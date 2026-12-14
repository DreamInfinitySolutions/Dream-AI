import { useEffect, useMemo, useState } from "react";
import { SidebarRail } from "./components/SidebarRail";
import { HeaderOrbHero } from "./components/HeaderOrbHero";
import { OverviewDashboard } from "./components/OverviewDashboard";
import { AssistantChatView } from "./components/AssistantChatView";
import { SupportRepliesView } from "./components/SupportRepliesView";
import { DataExplorerView } from "./components/DataExplorerView";
import { StudyLayersView } from "./components/StudyLayersView";
import {
  INITIAL_APP_DATA,
  INITIAL_FOCUS_TASKS,
  INITIAL_SCHEDULE_BLOCKS,
  INITIAL_SUPPORT_INQUIRIES,
} from "./data/dreamData";
import {
  AppDataRecord,
  AssistantMode,
  ChatMessage,
  FocusTask,
  NavSection,
  SupportInquiry,
} from "./types/dream";

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const SECTION_LABELS: Record<NavSection, string> = {
  overview: "Overview",
  assistant: "Infinity X AI Assistant",
  support: "Support & Auto-Replies",
  data: "Data Search & Filter",
  study: "Study Brief & Layers",
};

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>("overview");
  const [activeMode, setActiveMode] = useState<AssistantMode>(
    "Study & Learning Support"
  );

  const [inquiries, setInquiries] = useState<SupportInquiry[]>(() =>
    loadStored("dreamai_inquiries_v1", INITIAL_SUPPORT_INQUIRIES)
  );
  const [selectedInquiryId, setSelectedInquiryId] = useState<string>(
    INITIAL_SUPPORT_INQUIRIES[0].id
  );
  const [tasks, setTasks] = useState<FocusTask[]>(() =>
    loadStored("dreamai_tasks_v1", INITIAL_FOCUS_TASKS)
  );
  const [records, setRecords] = useState<AppDataRecord[]>(() =>
    loadStored("dreamai_records_v1", INITIAL_APP_DATA)
  );
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() =>
    loadStored("dreamai_chat_v1", [])
  );

  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem("dreamai_inquiries_v1", JSON.stringify(inquiries));
    } catch {
      // Ignore storage quota errors
    }
  }, [inquiries]);

  useEffect(() => {
    try {
      localStorage.setItem("dreamai_tasks_v1", JSON.stringify(tasks));
    } catch {
      // Ignore storage quota errors
    }
  }, [tasks]);

  useEffect(() => {
    try {
      localStorage.setItem("dreamai_records_v1", JSON.stringify(records));
    } catch {
      // Ignore storage quota errors
    }
  }, [records]);

  useEffect(() => {
    try {
      localStorage.setItem("dreamai_chat_v1", JSON.stringify(chatMessages));
    } catch {
      // Ignore storage quota errors
    }
  }, [chatMessages]);

  const appContextString = useMemo(() => {
    const taskLines = tasks
      .map((t) => `- [${t.completed ? "Done" : "Open"}] ${t.title} (${t.category})`)
      .join("\n");
    const scheduleLines = INITIAL_SCHEDULE_BLOCKS.map(
      (s) => `- ${s.timeLabel}: ${s.title} (${s.subtitle})`
    ).join("\n");
    const recordLines = records
      .map((r) => `- [${r.category}] ${r.title} (${r.subtitle}): ${r.details}`)
      .join("\n");
    const inquiryLines = inquiries
      .map(
        (i) =>
          `- [${i.status}] From ${i.sender} | ${i.subject}: ${i.question}`
      )
      .join("\n");

    return `Today's Focus Tasks:\n${taskLines}\n\nToday's Schedule:\n${scheduleLines}\n\nApp Data (Courses, Notes, Schedules, Records, FAQs):\n${recordLines}\n\nSupport Queue:\n${inquiryLines}`;
  }, [tasks, records, inquiries]);

  const handleSendChatMessage = async (
    text: string,
    mode: AssistantMode = activeMode
  ) => {
    const nowTime = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text,
      timestamp: nowTime,
      mode,
    };

    const updatedHistory = [...chatMessages, userMsg];
    setChatMessages(updatedHistory);
    setIsChatLoading(true);
    setChatError(null);

    try {
      const res = await fetch("/api/dream-ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedHistory.slice(-12).map((m) => ({
            role: m.role,
            text: m.text,
          })),
          mode,
          appContext: appContextString,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Dream AI could not respond.");
      }

      const modelMsg: ChatMessage = {
        id: `m-${Date.now()}`,
        role: "model",
        text: data.reply || "",
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        mode,
      };
      setChatMessages((prev) => [...prev, modelMsg]);
    } catch (err) {
      setChatError(
        err instanceof Error ? err.message : "Failed to connect to Dream AI."
      );
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleQuickPrompt = (prompt: string) => {
    setActiveSection("assistant");
    void handleSendChatMessage(prompt, activeMode);
  };

  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleAddTask = (title: string) => {
    setTasks((prev) => [
      ...prev,
      {
        id: `task-${Date.now()}`,
        title,
        completed: false,
        category: "Study",
      },
    ]);
  };

  const handleSelectInquiryFromOverview = (id: string) => {
    setSelectedInquiryId(id);
    setActiveSection("support");
  };

  const handleAddInquiry = (
    inq: Omit<SupportInquiry, "id" | "time" | "status">
  ) => {
    const newId = `inq-${Date.now()}`;
    setInquiries((prev) => [
      {
        ...inq,
        id: newId,
        time: "Just now",
        status: "Pending",
      },
      ...prev,
    ]);
    setSelectedInquiryId(newId);
  };

  const handleUpdateInquiryReply = (
    id: string,
    draftReply: string,
    markReplied = false
  ) => {
    setInquiries((prev) =>
      prev.map((inq) =>
        inq.id === id
          ? {
              ...inq,
              draftReply,
              status: markReplied ? "Replied" : inq.status,
            }
          : inq
      )
    );
  };

  const handleAddRecord = (record: Omit<AppDataRecord, "id">) => {
    setRecords((prev) => [
      {
        ...record,
        id: `rec-${Date.now()}`,
      },
      ...prev,
    ]);
  };

  const pendingSupportCount = inquiries.filter(
    (i) => i.status === "Pending"
  ).length;

  return (
    <div className="min-h-screen flex bg-[#0B0D17] text-[#F1F3FA]">
      <SidebarRail
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        pendingSupportCount={pendingSupportCount}
      />

      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-5 pb-20 md:pb-8">
        <div className="max-w-[1280px] mx-auto space-y-5">
          <HeaderOrbHero
            onQuickAsk={handleQuickPrompt}
            activeSectionTitle={
              activeSection === "overview"
                ? undefined
                : SECTION_LABELS[activeSection]
            }
          />

          {activeSection === "overview" && (
            <OverviewDashboard
              inquiries={inquiries}
              schedule={INITIAL_SCHEDULE_BLOCKS}
              tasks={tasks}
              onToggleTask={handleToggleTask}
              onAddTask={handleAddTask}
              onNavigate={setActiveSection}
              onSelectInquiry={handleSelectInquiryFromOverview}
              onQuickPrompt={handleQuickPrompt}
            />
          )}

          {activeSection === "assistant" && (
            <AssistantChatView
              messages={chatMessages}
              activeMode={activeMode}
              onChangeMode={setActiveMode}
              onSendMessage={handleSendChatMessage}
              onClearChat={() => {
                setChatMessages([]);
                setChatError(null);
              }}
              isLoading={isChatLoading}
              errorMsg={chatError}
            />
          )}

          {activeSection === "support" && (
            <SupportRepliesView
              inquiries={inquiries}
              selectedInquiryId={selectedInquiryId}
              onSelectInquiry={setSelectedInquiryId}
              onAddInquiry={handleAddInquiry}
              onUpdateInquiryReply={handleUpdateInquiryReply}
              knowledgeBaseRecords={records}
            />
          )}

          {activeSection === "data" && (
            <DataExplorerView
              records={records}
              onAddRecord={handleAddRecord}
            />
          )}

          {activeSection === "study" && (
            <StudyLayersView
              onAskTutor={(topicPrompt) => {
                setActiveMode("Study & Learning Support");
                setActiveSection("assistant");
                void handleSendChatMessage(
                  topicPrompt,
                  "Study & Learning Support"
                );
              }}
            />
          )}
        </div>
      </main>
    </div>
  );
}
