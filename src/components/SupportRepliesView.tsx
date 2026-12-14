
import React, { useState } from "react";
import {
  Mail,
  Sparkles,
  Copy,
  Check,
  Plus,
  CheckCircle2,
} from "lucide-react";
import { AppDataRecord, SupportInquiry } from "../types/dream";

interface SupportRepliesViewProps {
  inquiries: SupportInquiry[];
  selectedInquiryId: string;
  onSelectInquiry: (id: string) => void;
  onAddInquiry: (inquiry: Omit<SupportInquiry, "id" | "time" | "status">) => void;
  onUpdateInquiryReply: (id: string, draftReply: string, markReplied?: boolean) => void;
  knowledgeBaseRecords: AppDataRecord[];
}

export const SupportRepliesView: React.FC<SupportRepliesViewProps> = ({
  inquiries,
  selectedInquiryId,
  onSelectInquiry,
  onAddInquiry,
  onUpdateInquiryReply,
  knowledgeBaseRecords,
}) => {
  const [filter, setFilter] = useState<"All" | "Pending" | "Replied">("All");
  const [tone, setTone] = useState("Casual, encouraging, and professional");
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showNewForm, setShowNewForm] = useState(false);

  const [newSender, setNewSender] = useState("");
  const [newSubject, setNewSubject] = useState("");
  const [newQuestion, setNewQuestion] = useState("");
  const [newCategory, setNewCategory] =
    useState<SupportInquiry["category"]>("Courses");

  const filtered = inquiries.filter((inq) =>
    filter === "All" ? true : inq.status === filter
  );

  const activeInquiry =
    inquiries.find((i) => i.id === selectedInquiryId) ??
    filtered[0] ??
    inquiries[0];

  const handleGenerateReply = async () => {
    if (!activeInquiry) return;
    setIsGenerating(true);
    setErrorMsg(null);

    try {
      const kbText = knowledgeBaseRecords
        .map(
          (r) =>
            `[${r.category}] ${r.title} (${r.subtitle}): ${r.details}`
        )
        .join("\n");

      const res = await fetch("/api/dream-ai/support-reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sender: activeInquiry.sender,
          subject: activeInquiry.subject,
          question: activeInquiry.question,
          tone,
          knowledgeBase: kbText,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate auto-reply.");
      }

      onUpdateInquiryReply(activeInquiry.id, data.reply || "", false);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not generate reply."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyReply = async () => {
    if (!activeInquiry?.draftReply) return;
    try {
      await navigator.clipboard.writeText(activeInquiry.draftReply);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleCreateInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim() || !newQuestion.trim()) return;
    onAddInquiry({
      sender: newSender.trim() || "Student User",
      subject: newSubject.trim(),
      question: newQuestion.trim(),
      category: newCategory,
    });
    setNewSender("");
    setNewSubject("");
    setNewQuestion("");
    setShowNewForm(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left Queue */}
      <section className="lg:col-span-5 rounded-2xl bg-[#121526] border border-white/[0.07] p-5 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-[#8B95B5]" />
            <h2 className="font-display text-[15px] font-semibold text-white">
              Support Queue
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowNewForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#201D42] hover:bg-[#2A2655] border border-[#6D5DF6]/35 text-xs font-medium text-[#D2C9FF] transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Question</span>
          </button>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0D101D] border border-white/[0.05] mb-4">
          {(["All", "Pending", "Replied"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                filter === tab
                  ? "bg-[#232748] text-white"
                  : "text-[#7C85A3] hover:text-white"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {showNewForm && (
          <form
            onSubmit={handleCreateInquiry}
            className="mb-4 rounded-xl bg-[#171B30] border border-[#6D5DF6]/30 p-4 space-y-3"
          >
            <input
              type="text"
              value={newSender}
              onChange={(e) => setNewSender(e.target.value)}
              placeholder="Sender name (e.g. Alex Kim)"
              className="w-full rounded-lg bg-[#0E1120] border border-white/[0.08] px-3 py-2 text-xs text-white placeholder-[#64748B] focus:outline-none focus:border-[#6D5DF6]"
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                placeholder="Subject *"
                required
                className="flex-1 rounded-lg bg-[#0E1120] border border-white/[0.08] px-3 py-2 text-xs text-white placeholder-[#64748B] focus:outline-none focus:border-[#6D5DF6]"
              />
              <select
                value={newCategory}
                onChange={(e) =>
                  setNewCategory(e.target.value as SupportInquiry["category"])
                }
                aria-label="Inquiry Category"
                className="rounded-lg bg-[#0E1120] border border-white/[0.08] px-2.5 py-2 text-xs text-[#E2E8F0] focus:outline-none focus:border-[#6D5DF6]"
              >
                <option value="Courses">Courses</option>
                <option value="Schedule">Schedule</option>
                <option value="Account">Account</option>
                <option value="Billing">Billing</option>
              </select>
            </div>
            <textarea
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              rows={3}
              required
              placeholder="Paste customer or student question *"
              className="w-full rounded-lg bg-[#0E1120] border border-white/[0.08] px-3 py-2 text-xs text-white placeholder-[#64748B] focus:outline-none focus:border-[#6D5DF6]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewForm(false)}
                className="px-3 py-1.5 rounded-lg text-xs text-[#94A3B8] hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-lg bg-[#6D5DF6] hover:bg-[#5B4CE6] text-xs font-medium text-white"
              >
                Add to Queue
              </button>
            </div>
          </form>
        )}

        <div className="space-y-2.5 overflow-y-auto max-h-[460px] pr-1">
          {filtered.length === 0 ? (
            <p className="text-center text-xs text-[#7C85A3] py-8">
              No {filter.toLowerCase()} inquiries right now.
            </p>
          ) : (
            filtered.map((inq) => {
              const isSelected = activeInquiry?.id === inq.id;
              return (
                <button
                  key={inq.id}
                  type="button"
                  onClick={() => onSelectInquiry(inq.id)}
                  className={`w-full text-left rounded-xl p-3.5 border transition-colors ${
                    isSelected
                      ? "bg-[#1D223E] border-[#6D5DF6]/50"
                      : "bg-[#171B30] border-white/[0.04] hover:border-white/[0.12]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#A594FD]">
                      {inq.sender} · {inq.category}
                    </span>
                    <span className="text-[11px] font-mono-tabular text-[#64748B]">
                      {inq.time}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-white truncate">
                    {inq.subject}
                  </p>
                  <p className="mt-1 text-xs text-[#94A3B8] line-clamp-2 leading-relaxed">
                    {inq.question}
                  </p>
                  <div className="mt-2 text-[11px] font-medium">
                    <span
                      className={
                        inq.status === "Replied"
                          ? "text-emerald-400"
                          : "text-[#94A3B8]"
                      }
                    >
                      Status: {inq.status}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </section>

      {/* Right Workspace: Draft & Send Auto-Reply */}
      <section className="lg:col-span-7 rounded-2xl bg-[#121526] border border-white/[0.07] p-5 flex flex-col justify-between">
        {activeInquiry ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-white/[0.07]">
              <div>
                <p className="text-xs text-[#94A3B8]">
                  From {activeInquiry.sender} · {activeInquiry.category} ·{" "}
                  <span className="font-mono-tabular">{activeInquiry.time}</span>
                </p>
                <h3 className="mt-1 font-display text-lg font-semibold text-white">
                  {activeInquiry.subject}
                </h3>
              </div>

              <span
                className={`text-xs font-medium ${
                  activeInquiry.status === "Replied"
                    ? "text-emerald-400"
                    : "text-[#A594FD]"
                }`}
              >
                {activeInquiry.status}
              </span>
            </div>

            <div className="rounded-xl bg-[#171B30] border border-white/[0.05] p-4">
              <p className="text-xs font-medium text-[#8B95B5] mb-1.5">
                Incoming Question
              </p>
              <p className="text-sm text-[#E2E8F0] leading-relaxed">
                {activeInquiry.question}
              </p>
            </div>

            {/* Tone & Generate Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="reply-tone"
                  className="text-xs text-[#94A3B8] whitespace-nowrap"
                >
                  Reply tone:
                </label>
                <select
                  id="reply-tone"
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="rounded-lg bg-[#171B30] border border-white/[0.08] px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#6D5DF6]"
                >
                  <option value="Casual, encouraging, and professional">
                    Casual &amp; Encouraging
                  </option>
                  <option value="Concise, direct, and polite">
                    Concise &amp; Direct
                  </option>
                  <option value="Step-by-step student support">
                    Step-by-Step Guide
                  </option>
                </select>
              </div>

              <button
                type="button"
                disabled={isGenerating}
                onClick={handleGenerateReply}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#6D5DF6] hover:bg-[#5B4CE6] disabled:opacity-50 text-xs sm:text-sm font-medium text-white transition-colors whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {isGenerating
                    ? "Drafting Reply..."
                    : "Draft Polite Auto-Reply"}
                </span>
              </button>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-xs text-rose-200"
              >
                {errorMsg}
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="draft-reply-box"
                  className="text-xs font-medium text-[#94A3B8]"
                >
                  Ready-to-Send Plain-Text Reply (Grounded in Workspace FAQs)
                </label>
                {activeInquiry.draftReply && (
                  <button
                    type="button"
                    onClick={handleCopyReply}
                    className="inline-flex items-center gap-1.5 text-xs text-[#A594FD] hover:text-white transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Reply</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <textarea
                id="draft-reply-box"
                rows={8}
                value={activeInquiry.draftReply ?? ""}
                onChange={(e) =>
                  onUpdateInquiryReply(activeInquiry.id, e.target.value, false)
                }
                placeholder="Click 'Draft Polite Auto-Reply' above to generate a ready-to-send answer using verified course and FAQ data..."
                className="w-full rounded-xl bg-[#0D101D] border border-white/[0.08] focus:border-[#6D5DF6]/70 p-4 text-sm text-[#F1F3FA] placeholder-[#525B7A] leading-relaxed focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={!activeInquiry.draftReply?.trim()}
                onClick={() =>
                  onUpdateInquiryReply(
                    activeInquiry.id,
                    activeInquiry.draftReply || "",
                    true
                  )
                }
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 disabled:opacity-40 text-xs sm:text-sm font-medium text-emerald-300 transition-colors whitespace-nowrap"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Mark as Replied</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="py-16 text-center text-sm text-[#94A3B8]">
            Select or add an inquiry to draft an Infinity X AI auto-reply.
          </div>
        )}
      </section>
    </div>
  );
};
            
