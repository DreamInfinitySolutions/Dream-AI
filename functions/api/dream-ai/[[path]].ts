
interface Env {
  GEMINI_API_KEY: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

const MODEL = "gemini-4-hydrogen";

const SYSTEM_INSTRUCTION = `
You are Dream AI, a helpful, friendly, accurate AI assistant.
Give clear, useful answers. Adapt explanations to the user's needs.
Never claim to have performed actions you did not perform.
`;

async function askGemini(
  env: Env,
  prompt: string,
  thinkingLevel: "LOW" | "MEDIUM" = "LOW",
  history?: Array<{ role: string; parts: Array<{ text: string }> }>
): Promise<string> {
  if (!env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }

  const contents = history?.length
    ? history
    : [{ role: "user", parts: [{ text: prompt }] }];

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${env.GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }]
        },
        contents,
        generationConfig: {
          thinkingConfig: { thinkingLevel },
          maxOutputTokens: 8192
        }
      })
    }
  );

  const data: any = await response.json();

  if (!response.ok) {
    throw new Error(
      data?.error?.message || `Gemini API error (${response.status})`
    );
  }

  const result = data?.candidates?.[0]?.content?.parts
    ?.map((part: any) => part.text || "")
    .join("");

  if (!result) throw new Error("Gemini returned an empty response.");
  return result;
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store"
    }
  });
}

export const onRequestPost = async ({ request, env }: PagesContext) => {
  try {
    const url = new URL(request.url);
    const endpoint = url.pathname.split("/").filter(Boolean).pop();
    const body: any = await request.json();

    if (endpoint === "chat") {
      if (!Array.isArray(body.messages)) {
        return json({ error: "Messages are required." }, 400);
      }

      const history = body.messages.map((message: any) => ({
        role: message.role === "assistant" || message.role === "model"
          ? "model"
          : "user",
        parts: [{
          text: String(message.content ?? message.text ?? "")
        }]
      }));

      const context = body.contextBlock
        ? `\nContext:\n${body.contextBlock}`
        : "";

      const mode = body.modeHint
        ? `\nCurrent mode: ${body.modeHint}`
        : "";

      if (context || mode) {
        history.unshift({
          role: "user",
          parts: [{ text: `Please use this context:${context}${mode}` }]
        });
      }

      const reply = await askGemini(env, "", "LOW", history);
      return json({ reply });
    }

    if (endpoint === "support-reply") {
      if (!body.question) {
        return json({ error: "Question is required." }, 400);
      }

      const prompt = `
Write a helpful support reply.

Sender: ${body.sender || "Not provided"}
Subject: ${body.subject || "Not provided"}
Question: ${body.question}
Tone: ${body.tone || "Professional"}

Knowledge base:
${body.knowledgeBase || "No additional information provided."}

Write only the reply message. Do not invent policies or facts.
`;

      const reply = await askGemini(env, prompt);
      return json({ reply });
    }

    if (endpoint === "data-summary") {
      if (!Array.isArray(body.records)) {
        return json({ error: "Records are required." }, 400);
      }

      const records = body.records.slice(0, 30);

      const prompt = `
Analyze and summarize these records.

User's question: ${body.query || "Give an overall summary"}
Category: ${body.category || "All"}

Records:
${JSON.stringify(records, null, 2)}

Provide a clear summary, important patterns, and useful insights.
Do not invent information that is not in the records.
`;

      const summary = await askGemini(env, prompt);
      return json({ summary });
    }

    if (endpoint === "study-svg") {
      if (!body.topic) {
        return json({ error: "Topic is required." }, 400);
      }

      const prompt = `
Create a clear educational diagram about: ${body.topic}

Return ONLY valid SVG markup.
Requirements:
- Include the complete <svg> element.
- Use a viewBox and responsive dimensions.
- Use readable labels and clear connections.
- Use simple shapes and an attractive educational layout.
- Do not include Markdown fences or explanations.
`;

      const output = await askGemini(env, prompt, "MEDIUM");
      const match = output.match(/<svg[\s\S]*?<\/svg>/i);

      if (!match) {
        return json({ error: "The AI did not return valid SVG." }, 502);
      }

      return json({ svg: match[0] });
    }

    return json({ error: "API endpoint not found." }, 404);

  } catch (error: any) {
    const message = error?.message || "Something went wrong.";

    return json({
      error: message
    }, 500);
  }
};
