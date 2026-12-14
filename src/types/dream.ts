export type NavSection =
  | "overview"
  | "assistant"
  | "support"
  | "data"
  | "study";

export type AssistantMode =
  | "Study & Learning Support"
  | "Personal Assistance"
  | "Data Search & Filtering"
  | "Customer Support";

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
  mode?: AssistantMode;
}

export interface SupportInquiry {
  id: string;
  sender: string;
  subject: string;
  question: string;
  time: string;
  category: "Courses" | "Account" | "Schedule" | "Billing";
  status: "Pending" | "Replied";
  draftReply?: string;
}

export interface ScheduleBlock {
  id: string;
  title: string;
  subtitle: string;
  startHour: number; // e.g. 9 for 9 AM
  durationHours: number; // e.g. 1.5
  timeLabel: string;
  accent: "purple" | "blue" | "slate";
}

export interface FocusTask {
  id: string;
  title: string;
  completed: boolean;
  category: "Study" | "Support" | "Personal";
}

export type DataCategory =
  | "All"
  | "Courses"
  | "Notes"
  | "Schedules"
  | "Records"
  | "FAQs";

export interface AppDataRecord {
  id: string;
  category: Exclude<DataCategory, "All">;
  title: string;
  subtitle: string;
  details: string;
  meta: string;
}

export interface SvgLayerInfo {
  id: string;
  label: string;
  visible: boolean;
  fillColor: string;
}

export interface SvgTextNodeInfo {
  index: number;
  text: string;
  layerId: string;
}
