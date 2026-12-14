import React from "react";
import {
  Home,
  Mail,
  Search,
  Layers,
  Sparkles,
} from "lucide-react";
import { NavSection } from "../types/dream";

interface SidebarRailProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  pendingSupportCount: number;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "overview", label: "Home Overview", icon: Home },
  { id: "assistant", label: "Dream AI Chat", icon: Sparkles },
  { id: "support", label: "Support Replies", icon: Mail },
  { id: "data", label: "Data & Schedule", icon: Search },
  { id: "study", label: "Study & Layers", icon: Layers },
];

export const SidebarRail: React.FC<SidebarRailProps> = ({
  activeSection,
  onSelectSection,
  pendingSupportCount,
}) => {
  return (
    <>
      {/* Desktop Left Vertical Icon Rail */}
      <aside
        aria-label="Primary Navigation"
        className="hidden md:flex flex-col items-center justify-between w-[72px] shrink-0 h-screen sticky top-0 bg-[#0A0C15] border-r border-white/[0.06] py-5 z-30"
      >
        <div className="flex flex-col items-center gap-6 w-full">
          {/* Given Dream AI Brand Logo */}
          <button
            type="button"
            onClick={() => onSelectSection("overview")}
            title="Dream AI Home"
            className="group relative w-11 h-11 rounded-xl overflow-hidden bg-[#12162A] border border-white/[0.1] hover:border-[#6D5DF6]/60 transition-colors flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D5DF6]"
          >
            <img
              src="/assets/aistudio/1797257405174_caaee118.png"
              alt="Dream AI Logo"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover scale-110 group-hover:scale-125 transition-transform duration-200"
            />
          </button>

          <div className="w-8 h-px bg-white/[0.07]" />

          {/* Navigation Stack */}
          <nav className="flex flex-col items-center gap-3 w-full px-3">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  title={item.label}
                  aria-label={item.label}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D5DF6] ${
                    isActive
                      ? "bg-[#232748] text-[#9D8DFB] border border-[#6D5DF6]/40 shadow-[0_0_20px_rgba(109,93,246,0.22)]"
                      : "text-[#6B7494] hover:text-[#CBD5E1] hover:bg-white/[0.04] border border-transparent"
                  }`}
                >
                  <Icon className="w-[19px] h-[19px]" />
                  {item.id === "support" && pendingSupportCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#6D5DF6] text-[10px] font-semibold text-white flex items-center justify-center tabular-nums">
                      {pendingSupportCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Brand Monogram */}
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => onSelectSection("assistant")}
            title="Ask Dream AI"
            aria-label="Open Dream AI Assistant"
            className="w-10 h-10 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.07] text-[#8E96B8] hover:text-white flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D5DF6]"
          >
            <span className="font-display text-xs font-semibold tracking-tight">
              AI
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar (under 15% viewport height) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-[#0A0C15]/95 backdrop-blur-md border-t border-white/[0.08] flex items-center justify-around px-2"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors ${
                isActive ? "text-[#9D8DFB]" : "text-[#7A84A6]"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label.split(" ")[0]}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
