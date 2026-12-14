import React, { useState } from "react";
import {
  Mail,
  Calendar,
  FileText,
  Zap,
  Target,
  ChevronRight,
  Sparkles,
  CheckCircle2,
  Circle,
  Plus,
  Search,
  Layers,
  MessageSquare,
} from "lucide-react";
import {
  FocusTask,
  NavSection,
  ScheduleBlock,
  SupportInquiry,
} from "../types/dream";

interface OverviewDashboardProps {
  inquiries: SupportInquiry[];
  schedule: ScheduleBlock[];
  tasks: FocusTask[];
  onToggleTask: (id: string) => void;
  onAddTask: (title: string) => void;
  onNavigate: (section: NavSection) => void;
  onSelectInquiry: (inquiryId: string) => void;
  onQuickPrompt: (prompt: string) => void;
}

const HOURS = [
  "9 AM",
  "10 AM",
  "11 AM",
  "12 PM",
  "1 PM",
  "2 PM",
  "3 PM",
  "4 PM",
  "5 PM",
];

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  inquiries,
  schedule,
  tasks,
  onToggleTask,
  onAddTask,
  onNavigate,
  onSelectInquiry,
  onQuickPrompt,
}) => {
  const [newTaskText, setNewTaskText] = useState("");
  const [showAddTask, setShowAddTask] = useState(false);

  const pendingInquiries = inquiries.filter((i) => i.status === "Pending");
  const completedCount = tasks.filter((t) => t.completed).length;
  const focusPercent =
    tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (focusPercent / 100) * circumference;

  const handleAddTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskText.trim();
    if (!trimmed) return;
    onAddTask(trimmed);
    setNewTaskText("");
    setShowAddTask(false);
  };

  const quickWorkflows = [
    {
      id: "wf-1",
      title: "Study & Concept Tutor",
      subtitle: "Explain concepts step-by-step & clarify doubts",
      icon: Sparkles,
      iconBg: "bg-[#23224A] text-[#9D8DFB]",
      status: "Active",
      onClick: () =>
        onQuickPrompt(
          "Explain a key concept from my CS-204 Algorithms notes step-by-step."
        ),
    },
    {
      id: "wf-2",
      title: "Search & Filter App Data",
      subtitle: "Courses, notes, schedules, records & FAQs",
      icon: Search,
      iconBg: "bg-[#1C2A4D] text-[#60A5FA]",
      status: "Active",
      onClick: () => onNavigate("data"),
    },
    {
      id: "wf-3",
      title: "Draft Support Auto-Replies",
      subtitle: "Polite, ready-to-send answers from verified FAQs",
      icon: MessageSquare,
      iconBg: "bg-[#242048] text-[#A78BFA]",
      status: "Active",
      onClick: () => onNavigate("support"),
    },
    {
      id: "wf-4",
      title: "Editable Layered Diagrams",
      subtitle: "Toggle layers, edit labels & export study SVGs",
      icon: Layers,
      iconBg: "bg-[#1A2D4F] text-[#38BDF8]",
      status: "Active",
      onClick: () => onNavigate("study"),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Row 1: 3 Equal Columns matching Screenshot */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Card 1: Support / Inbox Summary */}
        <section className="flex flex-col justify-between rounded-2xl bg-[#121526] border border-white/[0.07] p-5">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-[15px] font-medium text-[#F1F3FA]">
                <Mail className="w-4 h-4 text-[#8B95B5]" />
                <span className="font-display">Support</span>
                <span className="text-[#4E5775]" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#8B95B5] text-sm">Summary</span>
              </div>
              <span className="text-xs font-medium text-[#A594FD] tabular-nums">
                {pendingInquiries.length} pending
              </span>
            </div>

            <div className="space-y-2.5">
              {inquiries.slice(0, 3).map((inq) => (
                <button
                  key={inq.id}
                  type="button"
                  onClick={() => onSelectInquiry(inq.id)}
                  className="w-full text-left flex items-center justify-between gap-3 rounded-xl bg-[#181C32] hover:bg-[#1E2340] border border-white/[0.04] hover:border-[#6D5DF6]/40 px-3.5 py-3 transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-7 h-7 rounded-full bg-[#6D5DF6]/25 border border-[#6D5DF6]/40 text-[#C4B5FD] text-xs font-semibold flex items-center justify-center shrink-0">
                      {inq.sender.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#E2E8F0] truncate group-hover:text-white">
                        {inq.subject}
                      </p>
                      <p className="text-xs text-[#7C85A3] truncate">
                        {inq.sender} · {inq.category}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      inq.status === "Pending"
                        ? "bg-[#7C6CF9]"
                        : "bg-emerald-500/70"
                    }`}
                    title={inq.status}
                  />
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("support")}
            className="mt-4 w-full flex items-center justify-center gap-2 rounded-xl bg-[#201D42] hover:bg-[#292554] border border-[#6D5DF6]/35 px-4 py-2.5 text-xs sm:text-[13px] font-medium text-[#D2C9FF] transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 text-[#9D8DFB] shrink-0" />
            <span className="truncate">
              Dream AI: {pendingInquiries.length} inquiries ready for replies
            </span>
          </button>
        </section>

        {/* Card 2: Calendar / Schedule Today */}
        <section className="flex flex-col rounded-2xl bg-[#121526] border border-white/[0.07] p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-[15px] font-medium text-[#F1F3FA]">
              <Calendar className="w-4 h-4 text-[#8B95B5]" />
              <span className="font-display">Schedule</span>
              <span className="text-[#4E5775]" aria-hidden="true">
                ·
              </span>
              <span className="text-[#8B95B5] text-sm">Today</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("data")}
              className="text-xs text-[#8B95B5] hover:text-white transition-colors whitespace-nowrap"
            >
              Filter all
            </button>
          </div>

          {/* 9 AM - 5 PM Timeline matching screenshot */}
          <div className="relative flex-1 flex gap-3 min-h-[235px]">
            <div className="flex flex-col justify-between text-[11px] font-mono-tabular text-[#64748B] py-0.5 select-none shrink-0">
              {HOURS.map((h) => (
                <span key={h}>{h}</span>
              ))}
            </div>

            <div className="relative flex-1 border-l border-white/[0.06] pl-2.5 space-y-2">
              {schedule.map((block) => {
                const styleClasses =
                  block.accent === "purple"
                    ? "bg-[#34215E]/85 border-[#7C3AED]/30 hover:border-[#8B5CF6]/60"
                    : block.accent === "blue"
                      ? "bg-[#193059]/85 border-[#3B82F6]/30 hover:border-[#60A5FA]/60"
                      : "bg-[#1B1F33] border-white/[0.06] hover:border-white/[0.18]";

                const barColor =
                  block.accent === "purple"
                    ? "bg-[#9D6BFF]"
                    : block.accent === "blue"
                      ? "bg-[#60A5FA]"
                      : "bg-[#64748B]";

                return (
                  <button
                    key={block.id}
                    type="button"
                    onClick={() =>
                      onQuickPrompt(
                        `Help me prepare for "${block.title}" (${block.timeLabel}): ${block.subtitle}`
                      )
                    }
                    className={`w-full text-left rounded-lg border px-3 py-2 transition-colors ${styleClasses}`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${barColor}`}
                      />
                      <span className="text-xs font-medium text-[#F1F3FA] truncate">
                        {block.title}
                      </span>
                    </div>
                    <p className="mt-0.5 pl-3.5 text-[11px] text-[#94A3B8] truncate font-mono-tabular">
                      {block.timeLabel}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Card 3: Study Brief & Layered Diagrams */}
        <section className="flex flex-col justify-between rounded-2xl bg-[#121526] border border-white/[0.07] p-5">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-[15px] font-medium text-[#F1F3FA]">
                <FileText className="w-4 h-4 text-[#8B95B5]" />
                <span className="font-display">Study Brief</span>
              </div>
              <span className="text-xs text-[#7C85A3]">2 active guides</span>
            </div>

            {/* Atmospheric Violet Mountain Visual Banner matching Research Brief */}
            <div className="relative h-28 rounded-xl overflow-hidden border border-white/[0.06] bg-gradient-to-b from-[#1D1B4B] via-[#261B54] to-[#13172C] flex items-center justify-center mb-4">
              <svg
                aria-hidden="true"
                viewBox="0 0 320 112"
                className="absolute inset-0 w-full h-full opacity-55"
                preserveAspectRatio="none"
              >
                <path
                  d="M0 95 L75 55 L145 85 L225 45 L320 88 L320 112 L0 112 Z"
                  fill="#17143A"
                />
                <path
                  d="M0 105 L95 72 L185 95 L265 62 L320 96 L320 112 L0 112 Z"
                  fill="#0F1226"
                />
              </svg>
              <div className="relative z-10 w-12 h-12 rounded-2xl bg-[#6D5DF6]/30 border border-[#A594FD]/40 backdrop-blur-sm flex items-center justify-center shadow-[0_0_25px_rgba(109,93,246,0.45)]">
                <FileText className="w-5 h-5 text-[#E0DBFF]" />
              </div>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  text: "CS-204: BFS & DFS shortest-path breakdown",
                  prompt:
                    "Summarize BFS vs DFS from my CS-204 notes in short bullet points.",
                },
                {
                  text: "PSY-110: Dual-coding & spaced retrieval flow",
                  prompt:
                    "Explain dual-coding and spaced repetition intervals step-by-step.",
                },
                {
                  text: "Editable SVG Layer Studio ready to customize",
                  action: () => onNavigate("study"),
                },
              ].map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    item.action
                      ? item.action()
                      : item.prompt && onQuickPrompt(item.prompt)
                  }
                  className="w-full text-left flex items-center gap-2.5 text-xs text-[#CBD5E1] hover:text-white transition-colors py-0.5"
                >
                  <span className="w-2 h-2 rounded-full bg-[#7C6CF9] shrink-0" />
                  <span className="truncate">{item.text}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("study")}
            className="mt-4 w-full flex items-center justify-between rounded-xl bg-[#181C32] hover:bg-[#202644] border border-white/[0.06] px-4 py-2.5 text-xs font-medium text-[#E2E8F0] transition-colors"
          >
            <span>View full brief &amp; layers</span>
            <ChevronRight className="w-4 h-4 text-[#8B95B5]" />
          </button>
        </section>
      </div>

      {/* Row 2: 7/5 Asymmetric Split matching Screenshot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Lower Left: Workflows / Capabilities */}
        <section className="lg:col-span-7 rounded-2xl bg-[#121526] border border-white/[0.07] p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-[15px] font-medium text-[#F1F3FA]">
              <Zap className="w-4 h-4 text-[#8B95B5]" />
              <span className="font-display">Workflows</span>
              <span className="text-[#4E5775]" aria-hidden="true">
                ·
              </span>
              <span className="text-[#7DD3FC] text-sm font-normal">
                Dream AI
              </span>
            </div>
            <span className="text-xs text-[#7C85A3]">4 capabilities</span>
          </div>

          <div className="space-y-2.5">
            {quickWorkflows.map((wf) => {
              const Icon = wf.icon;
              return (
                <button
                  key={wf.id}
                  type="button"
                  onClick={wf.onClick}
                  className="w-full text-left flex items-center justify-between gap-4 rounded-xl bg-[#171B30] hover:bg-[#1D223D] border border-white/[0.05] hover:border-[#6D5DF6]/40 px-4 py-3 transition-colors group"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${wf.iconBg}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#F1F3FA] truncate group-hover:text-white">
                        {wf.title}
                      </p>
                      <p className="text-xs text-[#7C85A3] truncate">
                        {wf.subtitle}
                      </p>
                    </div>
                  </div>

                  <span className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs font-medium text-emerald-300 whitespace-nowrap">
                    {wf.status}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Lower Right: Today's Focus & Live Focus Score */}
        <section className="lg:col-span-5 flex flex-col justify-between rounded-2xl bg-[#121526] border border-white/[0.07] p-5">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-[15px] font-medium text-[#F1F3FA]">
                <Target className="w-4 h-4 text-[#8B95B5]" />
                <span className="font-display">Today&apos;s Focus</span>
              </div>
              <button
                type="button"
                onClick={() => setShowAddTask((prev) => !prev)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#A594FD] hover:text-white transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add task</span>
              </button>
            </div>

            {showAddTask && (
              <form onSubmit={handleAddTaskSubmit} className="mb-3 flex gap-2">
                <input
                  type="text"
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                  placeholder="New study or focus task..."
                  className="flex-1 rounded-lg bg-[#0E1120] border border-white/[0.1] px-3 py-1.5 text-xs text-white placeholder-[#64748B] focus:outline-none focus:border-[#6D5DF6]"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-[#6D5DF6] hover:bg-[#5B4CE6] text-xs font-medium text-white whitespace-nowrap"
                >
                  Save
                </button>
              </form>
            )}

            <div className="space-y-2.5 max-h-[168px] overflow-y-auto pr-1">
              {tasks.map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  className="w-full text-left flex items-center gap-3 py-1.5 px-2 rounded-lg hover:bg-white/[0.03] transition-colors"
                >
                  {task.completed ? (
                    <CheckCircle2 className="w-4 h-4 text-[#8B7CF8] shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-[#525B7A] shrink-0" />
                  )}
                  <span
                    className={`text-sm truncate ${
                      task.completed
                        ? "text-[#94A3B8] line-through"
                        : "text-[#E2E8F0]"
                    }`}
                  >
                    {task.title}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Focus Score Sub-Card matching Screenshot */}
          <div className="mt-5 flex items-center justify-between gap-4 rounded-xl bg-gradient-to-r from-[#1A1A38] to-[#171A30] border border-[#6D5DF6]/20 p-4">
            <div>
              <p className="font-display text-sm font-semibold text-white">
                Focus Score
              </p>
              <p className="mt-0.5 text-xs text-[#94A3B8] tabular-nums">
                {completedCount} of {tasks.length} tasks completed
              </p>
            </div>

            <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
              <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="5"
                />
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  fill="none"
                  stroke="#7C6CF9"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-300"
                />
              </svg>
              <span className="absolute font-mono-tabular text-sm font-semibold text-white">
                {focusPercent}%
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
