import React, { useMemo, useState } from "react";
import { Search, Sparkles, Plus, BookOpen, Calendar, FileText, HelpCircle, Users } from "lucide-react";
import { AppDataRecord, DataCategory } from "../types/dream";

interface DataExplorerViewProps {
  records: AppDataRecord[];
  onAddRecord: (record: Omit<AppDataRecord, "id">) => void;
}

const CATEGORIES: DataCategory[] = [
  "All",
  "Courses",
  "Notes",
  "Schedules",
  "Records",
  "FAQs",
];

function getCategoryIcon(category: Exclude<DataCategory, "All">) {
  switch (category) {
    case "Courses":
      return BookOpen;
    case "Notes":
      return FileText;
    case "Schedules":
      return Calendar;
    case "Records":
      return Users;
    case "FAQs":
      return HelpCircle;
  }
}

export const DataExplorerView: React.FC<DataExplorerViewProps> = ({
  records,
  onAddRecord,
}) => {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<DataCategory>("All");
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [showAdd, setShowAdd] = useState(false);
  const [newCat, setNewCat] = useState<Exclude<DataCategory, "All">>("Notes");
  const [newTitle, setNewTitle] = useState("");
  const [newSubtitle, setNewSubtitle] = useState("");
  const [newDetails, setNewDetails] = useState("");

  const filteredRecords = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter((rec) => {
      const catMatch = category === "All" || rec.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        rec.title.toLowerCase().includes(q) ||
        rec.subtitle.toLowerCase().includes(q) ||
        rec.details.toLowerCase().includes(q) ||
        rec.category.toLowerCase().includes(q)
      );
    });
  }, [records, query, category]);

  const handleSummarize = async () => {
    setIsSummarizing(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/dream-ai/data-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query,
          category,
          records: filteredRecords,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to summarize records.");
      }
      setAiSummary(data.summary || "");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not summarize data."
      );
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDetails.trim()) return;
    onAddRecord({
      category: newCat,
      title: newTitle.trim(),
      subtitle: newSubtitle.trim() || `${newCat} Entry`,
      details: newDetails.trim(),
      meta: "Added by User",
    });
    setNewTitle("");
    setNewSubtitle("");
    setNewDetails("");
    setShowAdd(false);
  };

  return (
    <div className="space-y-5">
      {/* Search, Filter & AI Summary Toolbar */}
      <section className="rounded-2xl bg-[#121526] border border-white/[0.07] p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6B7494] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search courses, notes, schedules, student records, or FAQs..."
              className="w-full rounded-xl bg-[#0D101D] border border-white/[0.08] focus:border-[#6D5DF6]/70 pl-10 pr-4 py-2.5 text-sm text-white placeholder-[#64748B] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowAdd((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#181C32] hover:bg-[#202644] border border-white/[0.08] text-xs font-medium text-[#E2E8F0] transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Record</span>
            </button>

            <button
              type="button"
              disabled={isSummarizing}
              onClick={handleSummarize}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#6D5DF6] hover:bg-[#5B4CE6] disabled:opacity-50 text-xs font-medium text-white transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {isSummarizing
                  ? "Summarizing..."
                  : `Summarize (${filteredRecords.length}) with Dream AI`}
              </span>
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#0D101D] border border-white/[0.05]">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  category === cat
                    ? "bg-[#232748] text-white"
                    : "text-[#7C85A3] hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <span className="text-xs text-[#7C85A3] tabular-nums">
            Showing {filteredRecords.length} of {records.length} items
          </span>
        </div>

        {showAdd && (
          <form
            onSubmit={handleAddSubmit}
            className="rounded-xl bg-[#171B30] border border-[#6D5DF6]/30 p-4 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={newCat}
                onChange={(e) =>
                  setNewCat(e.target.value as Exclude<DataCategory, "All">)
                }
                aria-label="Record Category"
                className="rounded-lg bg-[#0E1120] border border-white/[0.08] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#6D5DF6]"
              >
                <option value="Notes">Notes</option>
                <option value="Courses">Courses</option>
                <option value="Schedules">Schedules</option>
                <option value="Records">Records</option>
                <option value="FAQs">FAQs</option>
              </select>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Title *"
                required
                className="rounded-lg bg-[#0E1120] border border-white/[0.08] px-3 py-2 text-xs text-white placeholder-[#64748B] focus:outline-none focus:border-[#6D5DF6]"
              />
              <input
                type="text"
                value={newSubtitle}
                onChange={(e) => setNewSubtitle(e.target.value)}
                placeholder="Course / Instructor / Subtitle"
                className="rounded-lg bg-[#0E1120] border border-white/[0.08] px-3 py-2 text-xs text-white placeholder-[#64748B] focus:outline-none focus:border-[#6D5DF6]"
              />
            </div>
            <textarea
              value={newDetails}
              onChange={(e) => setNewDetails(e.target.value)}
              rows={2}
              required
              placeholder="Details (avoid passwords or sensitive payment data) *"
              className="w-full rounded-lg bg-[#0E1120] border border-white/[0.08] px-3 py-2 text-xs text-white placeholder-[#64748B] focus:outline-none focus:border-[#6D5DF6]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="px-3 py-1.5 rounded-lg text-xs text-[#94A3B8] hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-[#6D5DF6] hover:bg-[#5B4CE6] text-xs font-medium text-white"
              >
                Save Record
              </button>
            </div>
          </form>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-xs text-rose-200"
          >
            {errorMsg}
          </div>
        )}

        {aiSummary && (
          <div className="rounded-xl bg-[#181B36] border border-[#6D5DF6]/35 p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#C4B5FD]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Dream AI Filtered Summary</span>
              </div>
              <button
                type="button"
                onClick={() => setAiSummary(null)}
                className="text-xs text-[#8B95B5] hover:text-white"
              >
                Dismiss
              </button>
            </div>
            <p className="text-sm text-[#E2E8F0] whitespace-pre-wrap leading-relaxed">
              {aiSummary}
            </p>
          </div>
        )}
      </section>

      {/* Filtered Records Grid */}
      {filteredRecords.length === 0 ? (
        <div className="rounded-2xl bg-[#121526] border border-white/[0.07] p-12 text-center">
          <p className="text-sm font-medium text-white">
            No matching records found
          </p>
          <p className="mt-1 text-xs text-[#8B95B5]">
            Try clearing your search filter or adding a new note/course record.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredRecords.map((rec) => {
            const Icon = getCategoryIcon(rec.category);
            return (
              <article
                key={rec.id}
                className="rounded-2xl bg-[#121526] border border-white/[0.07] p-5 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#8B95B5] mb-2">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#A594FD]">
                      <Icon className="w-3.5 h-3.5" />
                      {rec.category}
                    </span>
                    <span>{rec.meta}</span>
                  </div>
                  <h3 className="font-display text-[15px] font-semibold text-white">
                    {rec.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#94A3B8]">
                    {rec.subtitle}
                  </p>
                  <p className="mt-2.5 text-xs text-[#CBD5E1] leading-relaxed">
                    {rec.details}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
