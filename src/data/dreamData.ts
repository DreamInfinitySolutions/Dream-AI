import {
  AppDataRecord,
  FocusTask,
  ScheduleBlock,
  SupportInquiry,
} from "../types/dream";

export const INITIAL_SUPPORT_INQUIRIES: SupportInquiry[] = [
  {
    id: "inq-1",
    sender: "Maya Lin",
    subject: "Module 4 study guide access & exam dates",
    question:
      "Hi! I enrolled in Intro to Data Structures (CS-204) yesterday and cannot find the Module 4 notes or the midterm review time. Could you share where to look?",
    time: "9:12 AM",
    category: "Courses",
    status: "Pending",
  },
  {
    id: "inq-2",
    sender: "Jordan Patel",
    subject: "Rescheduling weekly study check-in",
    question:
      "I have a lab conflict on Thursday at 2 PM. Is there an afternoon slot available on Friday for the study group check-in?",
    time: "8:45 AM",
    category: "Schedule",
    status: "Pending",
  },
  {
    id: "inq-3",
    sender: "Elena Rostova",
    subject: "Clarification on spaced repetition flashcards",
    question:
      "Can you briefly explain how Infinity X AI organizes spaced repetition notes and how I can export my study diagram?",
    time: "Yesterday",
    category: "Account",
    status: "Pending",
  },
];

export const INITIAL_SCHEDULE_BLOCKS: ScheduleBlock[] = [
  {
    id: "sch-1",
    title: "Algorithms & Graph Theory",
    subtitle: "CS-204 · Step-by-step review",
    startHour: 9,
    durationHours: 1.2,
    timeLabel: "9:00 AM – 10:15 AM",
    accent: "purple",
  },
  {
    id: "sch-2",
    title: "Student Doubt Triage & Replies",
    subtitle: "Support queue · 3 pending",
    startHour: 11,
    durationHours: 1.1,
    timeLabel: "11:00 AM – 12:05 PM",
    accent: "blue",
  },
  {
    id: "sch-3",
    title: "Midday Break & Quick Recap",
    subtitle: "Review morning notes",
    startHour: 12.6,
    durationHours: 0.7,
    timeLabel: "12:35 PM – 1:15 PM",
    accent: "slate",
  },
  {
    id: "sch-4",
    title: "Cognitive Psychology Brief",
    subtitle: "PSY-110 · Visual diagramming",
    startHour: 14,
    durationHours: 1.1,
    timeLabel: "2:00 PM – 3:05 PM",
    accent: "purple",
  },
  {
    id: "sch-5",
    title: "Evening Focus Wrap-up",
    subtitle: "Organize tomorrow's tasks",
    startHour: 16,
    durationHours: 1.0,
    timeLabel: "4:00 PM – 5:00 PM",
    accent: "blue",
  },
];

export const INITIAL_FOCUS_TASKS: FocusTask[] = [
  {
    id: "task-1",
    title: "Review CS-204 Graph Traversal notes",
    completed: true,
    category: "Study",
  },
  {
    id: "task-2",
    title: "Draft replies for student inquiries",
    completed: true,
    category: "Support",
  },
  {
    id: "task-3",
    title: "Build layered Memory Model diagram",
    completed: false,
    category: "Study",
  },
];

export const INITIAL_APP_DATA: AppDataRecord[] = [
  {
    id: "crs-204",
    category: "Courses",
    title: "CS-204: Data Structures & Algorithms",
    subtitle: "Instructor: Dr. Priya Nair · Mon/Wed 9:00 AM",
    details:
      "Covers trees, graphs, shortest paths (BFS, DFS, Dijkstra), and dynamic programming. Module 4 notes are under the Algorithms Study Brief. Midterm review session is Friday at 3:00 PM.",
    meta: "Active · 12 Weeks",
  },
  {
    id: "crs-110",
    category: "Courses",
    title: "PSY-110: Cognitive Psychology & Memory",
    subtitle: "Instructor: Prof. Marcus Vance · Tue/Thu 2:00 PM",
    details:
      "Explores working memory, long-term encoding, spaced repetition, and dual-coding theory. Weekly concept diagrams due Thursdays.",
    meta: "Active · 10 Weeks",
  },
  {
    id: "crs-305",
    category: "Courses",
    title: "BUS-305: Customer Experience & Support Ops",
    subtitle: "Instructor: Hannah Cho · Fri 11:00 AM",
    details:
      "Focuses on clear, empathetic response writing, FAQ knowledge structuring, and triage workflows.",
    meta: "Active · 8 Weeks",
  },
  {
    id: "note-1",
    category: "Notes",
    title: "BFS vs DFS Quick Comparison",
    subtitle: "CS-204 · Module 4 Study Note",
    details:
      "BFS uses a Queue (FIFO) and finds shortest paths in unweighted graphs. DFS uses a Stack or recursion and excels at cycle detection and topological sorting.",
    meta: "Updated Today",
  },
  {
    id: "note-2",
    category: "Notes",
    title: "Spaced Repetition Intervals",
    subtitle: "PSY-110 · Memory Retention Note",
    details:
      "Review new concepts at Day 1, Day 3, Day 7, and Day 21. Active recall combined with visual diagrams improves long-term retention.",
    meta: "Updated Yesterday",
  },
  {
    id: "sch-rec-1",
    category: "Schedules",
    title: "Friday Study Group Check-in Slots",
    subtitle: "Weekly Student Support Office Hours",
    details:
      "Available Friday afternoon slots: 1:30 PM – 2:00 PM, 3:00 PM – 3:30 PM, and 4:15 PM – 4:45 PM in Study Room B or online.",
    meta: "Weekly · Fridays",
  },
  {
    id: "rec-1",
    category: "Records",
    title: "Maya Lin · CS-204 Enrollment",
    subtitle: "Cohort: Fall Term · Status: Enrolled",
    details:
      "Enrolled in CS-204 and PSY-110. Completed Modules 1–3 with 92% average quiz score. Pending Module 4 study guide check.",
    meta: "Student Record",
  },
  {
    id: "rec-2",
    category: "Records",
    title: "Jordan Patel · Study Group Track",
    subtitle: "Cohort: Fall Term · Status: Enrolled",
    details:
      "Enrolled in CS-204 and BUS-305. Attended 6 of 6 weekly check-ins. Requested Thursday-to-Friday check-in reschedule.",
    meta: "Student Record",
  },
  {
    id: "faq-1",
    category: "FAQs",
    title: "Where do I find Module study notes?",
    subtitle: "Category: Courses & Materials",
    details:
      "Open the Data Search tab and filter by Notes or Courses, or check the Study Brief card on the Home Overview.",
    meta: "FAQ · Verified",
  },
  {
    id: "faq-2",
    category: "FAQs",
    title: "How do I export a layered study diagram?",
    subtitle: "Category: Study Tools",
    details:
      "In the Study & Layers workspace, toggle or edit any diagram layer and click Export .SVG in the top toolbar to download your file.",
    meta: "FAQ · Verified",
  },
  {
    id: "faq-3",
    category: "FAQs",
    title: "Can I reschedule a weekly study check-in?",
    subtitle: "Category: Scheduling",
    details:
      "Yes. Friday afternoon slots (1:30 PM, 3:00 PM, or 4:15 PM) are open for check-in rescheduling. Reply with your preferred time.",
    meta: "FAQ · Verified",
  },
];

export const DEFAULT_STUDY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 460">
  <g id="layer-backdrop" data-layer="Background Grid">
    <rect x="0" y="0" width="800" height="460" rx="16" fill="#0F1324" />
    <path d="M0 115 H800 M0 230 H800 M0 345 H800 M200 0 V460 M400 0 V460 M600 0 V460" stroke="#1E2544" stroke-width="1" />
  </g>
  <g id="layer-connectors" data-layer="Flow Connectors">
    <path d="M235 230 L315 230" stroke="#6D5DF6" stroke-width="3" fill="none" />
    <path d="M485 230 L565 230" stroke="#38BDF8" stroke-width="3" fill="none" />
    <path d="M400 165 L400 115" stroke="#8B5CF6" stroke-width="2" stroke-dasharray="5 5" fill="none" />
  </g>
  <g id="layer-nodes" data-layer="Concept Nodes">
    <rect x="65" y="175" width="170" height="110" rx="14" fill="#1B2142" stroke="#6D5DF6" stroke-width="2" />
    <rect x="315" y="165" width="170" height="130" rx="14" fill="#231D4B" stroke="#8B5CF6" stroke-width="2" />
    <rect x="565" y="175" width="170" height="110" rx="14" fill="#162947" stroke="#38BDF8" stroke-width="2" />
    <rect x="290" y="55" width="220" height="60" rx="12" fill="#171C36" stroke="#4F46E5" stroke-width="1.5" />
  </g>
  <g id="layer-labels" data-layer="Editable Text Labels">
    <text x="400" y="90" text-anchor="middle" fill="#E2E8F0" font-size="16" font-weight="600" font-family="Plus Jakarta Sans, sans-serif">Active Recall &amp; Dual Coding</text>
    <text x="150" y="220" text-anchor="middle" fill="#F1F3FA" font-size="16" font-weight="600" font-family="Plus Jakarta Sans, sans-serif">1. Sensory Input</text>
    <text x="150" y="246" text-anchor="middle" fill="#94A3B8" font-size="12" font-family="DM Sans, sans-serif">Notes &amp; visual cues</text>
    <text x="400" y="220" text-anchor="middle" fill="#F1F3FA" font-size="16" font-weight="600" font-family="Plus Jakarta Sans, sans-serif">2. Working Memory</text>
    <text x="400" y="246" text-anchor="middle" fill="#94A3B8" font-size="12" font-family="DM Sans, sans-serif">Step-by-step synthesis</text>
    <text x="650" y="220" text-anchor="middle" fill="#F1F3FA" font-size="16" font-weight="600" font-family="Plus Jakarta Sans, sans-serif">3. Long-Term Store</text>
    <text x="650" y="246" text-anchor="middle" fill="#94A3B8" font-size="12" font-family="DM Sans, sans-serif">Spaced retrieval</text>
  </g>
</svg>`;
