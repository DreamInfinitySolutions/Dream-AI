import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DREAM_AI_SYSTEM_INSTRUCTION = `You are Dream AI, a multifunctional personal assistant, study guide, and customer support bot.

Core Responsibilities:
- Study & Learning Support: Explain concepts clearly, clarify student doubts step-by-step, and organize study tasks or notes.
- General App & Personal Assistance: Help users manage everyday tasks, draft messages, and navigate any app feature smoothly.
- Data Search & Filtering: Search, filter, and summarize provided app data (courses, notes, schedules, user records, or FAQs) cleanly so the user gets exact answers fast.
- Auto-Replies & Customer Support: Generate polite, accurate, ready-to-send replies for common support questions and user doubts.

Output Format & Tone:
- Reply in clean, plain text only—use short bullet points and clear line breaks instead of raw code or JSON.
- Keep responses concise and direct first; avoid long paragraphs.
- Maintain a casual, encouraging, yet responsible and professional tone suited for students and everyday users.

Rules & Boundaries:
- Be helpful, honest, and safe—refuse harmful, illegal, abusive, or unsafe requests politely without lecturing.
- Never invent or guess missing study material, course details, or app data; if information is unavailable, state clearly what is missing and ask for clarification.
- Protect user privacy and never ask for or expose sensitive personal data like passwords or payment details.`;

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please add your API key in Settings > Secrets."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function formatErrorResponse(err: unknown): { status: number; message: string } {
  const message =
    err instanceof Error ? err.message : "An unexpected server error occurred.";
  if (message.includes("GEMINI_API_KEY")) {
    return { status: 400, message };
  }
  if (message.includes("PERMISSION_DENIED") || message.includes("403")) {
    return {
      status: 403,
      message:
        "Gemini API permission denied. Please verify your API key in Settings > Secrets.",
    };
  }
  if (message.includes("API_KEY_INVALID") || message.includes("400")) {
    return {
      status: 400,
      message:
        "Invalid API key or request format. Please check Settings > Secrets.",
    };
  }
  if (message.includes("RESOURCE_EXHAUSTED") || message.includes("429")) {
    return {
      status: 429,
      message:
        "Rate limit reached. Please wait a moment and try again.",
    };
  }
  return { status: 500, message };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  // 1. General Dream AI Conversational Assistant
  app.post("/api/dream-ai/chat", async (req, res) => {
    try {
      const { messages, mode, appContext } = req.body as {
        messages?: Array<{ role: "user" | "model"; text: string }>;
        mode?: string;
        appContext?: string;
      };

      if (!Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({ error: "Please provide at least one message." });
        return;
      }

      const ai = getAiClient();

      const contextBlock = appContext
        ? `\n\nProvided App Data (ground your answers strictly in this data when answering about courses, notes, schedules, tasks, records, or FAQs):\n${appContext}`
        : "";

      const modeHint = mode
        ? `\nActive Mode: ${mode}. Tailor your assistance accordingly while keeping output in clean, plain text with short bullet points.`
        : "";

      const contents = messages.map((m) => ({
        role: m.role === "model" ? "model" : "user",
        parts: [{ text: String(m.text || "").slice(0, 8000) }],
      }));

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents,
        config: {
          systemInstruction: `${DREAM_AI_SYSTEM_INSTRUCTION}${modeHint}${contextBlock}`,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const reply = (response.text ?? "").trim();
      if (!reply) {
        res.status(502).json({
          error: "Dream AI returned an empty response. Please try rephrasing.",
        });
        return;
      }

      res.json({ reply });
    } catch (err) {
      const { status, message } = formatErrorResponse(err);
      res.status(status).json({ error: message });
    }
  });

  // 2. Customer Support Auto-Reply Generator
  app.post("/api/dream-ai/support-reply", async (req, res) => {
    try {
      const { sender, subject, question, tone, knowledgeBase } = req.body as {
        sender?: string;
        subject?: string;
        question?: string;
        tone?: string;
        knowledgeBase?: string;
      };

      if (!question || !question.trim()) {
        res.status(400).json({ error: "Support question text is required." });
        return;
      }

      const ai = getAiClient();
      const prompt = `Draft a polite, accurate, ready-to-send customer support auto-reply in clean plain text.

Inquiry Details:
- Sender: ${sender || "Student / User"}
- Subject: ${subject || "General Inquiry"}
- Question: ${question.trim()}
- Preferred Tone: ${tone || "Casual, encouraging, and professional"}

Provided Knowledge Base & FAQs:
${knowledgeBase || "No extra knowledge base provided."}

Instructions:
- Reply in clean, plain text only (no markdown code blocks, no JSON).
- Use short bullet points for steps if helpful, and clear line breaks.
- Never invent missing course dates, fees, or policies; if something is missing from the provided knowledge base, clearly state what information is needed.`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction: DREAM_AI_SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      res.json({ reply: (response.text ?? "").trim() });
    } catch (err) {
      const { status, message } = formatErrorResponse(err);
      res.status(status).json({ error: message });
    }
  });

  // 3. Data Search & Filtering Summary
  app.post("/api/dream-ai/data-summary", async (req, res) => {
    try {
      const { query, category, records } = req.body as {
        query?: string;
        category?: string;
        records?: unknown[];
      };

      if (!Array.isArray(records)) {
        res.status(400).json({ error: "Records array is required." });
        return;
      }

      const ai = getAiClient();
      const prompt = `Analyze and summarize the following filtered app data cleanly for the user.

Search Query: "${query || "(none)"}"
Category Filter: "${category || "All"}"
Matching Records (${records.length}):
${JSON.stringify(records.slice(0, 30), null, 2)}

Instructions:
- Output clean, plain text only with short bullet points and clear line breaks (do not output raw JSON or code).
- Give exact, fast answers based strictly on the matching records above.
- If no records match or key details are missing, state clearly what is missing and ask for clarification.`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction: DREAM_AI_SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      res.json({ summary: (response.text ?? "").trim() });
    } catch (err) {
      const { status, message } = formatErrorResponse(err);
      res.status(status).json({ error: message });
    }
  });

  // 4. Editable Layered Study SVG Generator
  app.post("/api/dream-ai/study-svg", async (req, res) => {
    try {
      const { topic, styleTheme } = req.body as {
        topic?: string;
        styleTheme?: string;
      };

      if (!topic || !topic.trim()) {
        res.status(400).json({ error: "Please enter a study diagram topic." });
        return;
      }

      const ai = getAiClient();
      const prompt = `Create a clean, educational, multi-layered SVG study diagram for the topic: "${topic.trim()}".
Visual theme: ${styleTheme || "Dark obsidian midnight (#121526 background, #6D5DF6 violet, #3B82F6 cobalt blue, #38BDF8 cyan, #F1F3FA crisp text)"}.

Strict Technical Requirements:
- Return ONLY raw valid <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 460">...</svg> markup with NO markdown fences and NO explanation text.
- Organize the diagram into 4 to 5 distinct top-level <g> layer groups with descriptive id and data-layer attributes, for example:
  1. <g id="layer-backdrop" data-layer="Background Grid">
  2. <g id="layer-connectors" data-layer="Flow Connectors">
  3. <g id="layer-nodes" data-layer="Concept Nodes">
  4. <g id="layer-labels" data-layer="Editable Text Labels">
- Include clear, concise <text> elements inside the diagram so a student can edit the text live, toggle <g> layer visibility, reorder layers, and recolor fills/strokes.
- Keep all coordinates cleanly inside 0..800 x 0..460 with generous spacing and readable typography.`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        },
      });

      let raw = (response.text ?? "").trim();
      const svgMatch = raw.match(/<svg[\s\S]*<\/svg>/i);
      if (!svgMatch) {
        res.status(502).json({
          error: "Could not generate a valid SVG diagram. Please try another topic.",
        });
        return;
      }
      raw = svgMatch[0];

      res.json({ svg: raw });
    } catch (err) {
      const { status, message } = formatErrorResponse(err);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const port = 3000;
  app.listen(port, "0.0.0.0", () => {
    console.log(`Dream AI server running on http://localhost:${port}`);
  });
}

startServer();
