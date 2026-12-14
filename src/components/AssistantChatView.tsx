
import React, { useEffect, useRef, useState } from "react";
import {
  Send,
  Sparkles,
  Copy,
  Check,
  Trash2,
  BookOpen,
  Compass,
  Search,
  MessageSquare,
} from "lucide-react";
import { AssistantMode, ChatMessage } from "../types/dream";

interface AssistantChatViewProps {
  messages: ChatMessage[];
  activeMode: AssistantMode;
  onChangeMode: (mode: AssistantMode) => void;
  onSendMessage: (text: string, mode: AssistantMode) => Promise<void>;
  onClearChat: () => void;
  isLoading: boolean;
  errorMsg: string | null;
}

const MODES: Array<{
  id: AssistantMode;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "Study & Learning Support", shortLabel: "Study Guide", icon: BookOpen },
  { id: "Personal Assistance", shortLabel: "Personal", icon: Compass },
  { id: "Data Search & Filtering", shortLabel: "Data Search", icon: Search },
  { id: "Customer Support", shortLabel: "Support", icon: MessageSquare },
];

const QUICK_PROMPTS: Record<AssistantMode, string[]> = {
  "Study & Learning Support": [
    "Explain BFS vs DFS step-by-step from my CS-204 notes.",
    "Break down spaced repetition intervals into an easy study plan.",
    "Quiz me with 3 quick questions on Working Memory.",
  ],
  "Personal Assistance": [
    "Organize my remaining focus tasks for today.",
    "Draft a short, polite message to reschedule my study group.",
    "Summarize my schedule between 9 AM and 5 PM.",
  ],
  "Data Search & Filtering": [
    "Which courses are active right now and who teaches them?",
    "List all available Friday study group check-in time slots.",
    "Show Maya Lin's current enrollment details.",
  ],
  "Customer Support": [
    "Draft a polite reply explaining where students find Module 4 notes.",
    "Write a helpful answer for a student asking how to export diagrams.",
    "Reply to Jordan Patel about Friday afternoon office hours.",
  ],
};

export const AssistantChatView: React.FC<AssistantChatViewProps> = ({
  messages,
  activeMode,
  onChangeMode,
  onSendMessage,
  onClearChat,
  isLoading,
  errorMsg,
}) => {
  const [input, setInput] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [logoError, setLogoError] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    setInput("");
    await onSendMessage(trimmed, activeMode);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Mode & Prompt Starters */}
        <aside className="lg:col-span-4 space-y-5">
          <section className="rounded-2xl bg-[#121526] border border-white/[0.07] p-5">
            <h2 className="font-display text-sm font-semibold text-white mb-3">
              Assistant Mode
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
              {MODES.map((m) => {
                const Icon = m.icon;
                const active = activeMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onChangeMode(m.id)}
                    className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-medium transition-colors border ${
                      active
                        ? "bg-[#222647] border-[#6D5DF6]/50 text-white"
                        : "bg-[#171B30] border-white/[0.04] text-[#94A3B8] hover:text-white hover:border-white/[0.12]"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? "text-[#9D8DFB]" : "text-[#6B7494]"
                      }`}
                    />
                    <span className="truncate">{m.id}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl bg-[#121526] border border-white/[0.07] p-5">
            <h2 className="font-display text-sm font-semibold text-white mb-3">
              Quick Prompts
            </h2>
            <div className="space-y-2">
              {QUICK_PROMPTS[activeMode].map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={isLoading}
                  onClick={() => onSendMessage(prompt, activeMode)}
                  className="w-full text-left rounded-xl bg-[#171B30] hover:bg-[#1E2340] border border-white/[0.05] hover:border-[#6D5DF6]/40 px-3.5 py-2.5 text-xs text-[#CBD5E1] hover:text-white transition-colors leading-relaxed disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </section>
        </aside>

        {/* Right Column: Conversation Thread */}
        <section className="lg:col-span-8 flex flex-col rounded-2xl bg-[#121526] border border-white/[0.07] min-h-[540px] max-h-[680px]">
          <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/[0.07]">
            <div className="flex items-center gap-2.5 min-w-0">
              <Sparkles className="w-4 h-4 text-[#8B7CF8] shrink-0" />
              <h2 className="font-display text-[15px] font-semibold text-white truncate">
                Infinity X AI
              </h2>
              <span className="text-[#475569]" aria-hidden="true">
                ·
              </span>
              <span className="text-xs text-[#94A3B8] truncate">{activeMode}</span>
            </div>

            {messages.length > 0 && (
              <button
                type="button"
                onClick={onClearChat}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-[#94A3B8] hover:text-white hover:bg-white/[0.05] transition-colors whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
                {!logoError ? (
                  <img
                 src="/assets/aistudio/1797257405174_caaee118.png"
                 alt="Infinity X AI"
                 onError={() => setLogoError(true)}
                 referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-2xl object-cover border border-white/15 mb-4"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-[#222647] border border-[#6D5DF6]/40 mb-4 flex items-center justify-center">
                    <Sparkles className="w-8 h-8 text-[#9D8DFB]" />
                  </div>
                )}
                <h3 className="font-display text-lg font-semibold text-white">
                  How can Infinity X AI help today?
                </h3>
                <p className="mt-1.5 text-sm text-[#94A3B8] max-w-md leading-relaxed">
                  Ask a study doubt, filter your courses and notes, organize daily
                  tasks, or draft a polite support reply. Answers stay concise and
                  grounded in your workspace data.
                </p>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === "user"
                        ? "bg-[#6D5DF6] text-white rounded-br-sm"
                        : "bg-[#181C32] border border-white/[0.06] text-[#E2E8F0] rounded-bl-sm"
                    }`}
                  >
                    {msg.text}
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 px-1 text-[11px] text-[#64748B] font-mono-tabular">
                    <span>{msg.timestamp}</span>
                    {msg.role === "model" && (
                      <button
                        type="button"
                        onClick={() => handleCopy(msg.id, msg.text)}
                        className="inline-flex items-center gap-1 text-[#8B95B5] hover:text-white transition-colors"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-400">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}

            {isLoading && (
              <div className="flex items-start">
                <div className="rounded-2xl rounded-bl-sm bg-[#181C32] border border-white/[0.06] px-4 py-3 text-sm text-[#94A3B8]">
                  Thinking through your request...
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-xs text-rose-200"
              >
                {errorMsg}
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input Composer */}
          <form
            onSubmit={handleSubmit}
            className="p-4 border-t border-white/[0.07] bg-[#0F1222] rounded-b-2xl flex items-center gap-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Message Infinity X AI (${activeMode})...`}
              className="flex-1 bg-[#171B30] border border-white/[0.08] focus:border-[#6D5DF6]/70 rounded-xl px-4 py-2.5 text-sm text-white placeholder-[#64748B] focus:outline-none transition-colors"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#6D5DF6] hover:bg-[#5B4CE6] disabled:opacity-45 text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </section>
      </div>

      {/* Company Footer */}
      <footer className="w-full text-center py-4">
        <p className="text-xs text-[#64748B] tracking-wide">
          From <span className="font-semibold text-[#9D8DFB]">DreamInfinitySolutions</span>
        </p>
      </footer>
    </div>
  );
};
