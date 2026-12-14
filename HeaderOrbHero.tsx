import React, { useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";

interface HeaderOrbHeroProps {
  onQuickAsk: (prompt: string) => void;
  activeSectionTitle?: string;
}

function getGreetingByHour(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export const HeaderOrbHero: React.FC<HeaderOrbHeroProps> = ({
  onQuickAsk,
  activeSectionTitle,
}) => {
  const [quickInput, setQuickInput] = useState("");
  const greeting = getGreetingByHour();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickInput.trim();
    if (!trimmed) return;
    onQuickAsk(trimmed);
    setQuickInput("");
  };

  return (
    <header className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-gradient-to-br from-[#11152A] via-[#0E1122] to-[#0B0D17] px-6 py-6 md:px-8 md:py-7">
      {/* Subtle Cosmic Starfield Waves & Luminous Orb on Right (matching screenshot) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <svg
          className="absolute right-0 top-0 h-full w-2/3 opacity-35"
          viewBox="0 0 600 220"
          fill="none"
          preserveAspectRatio="none"
        >
          <path
            d="M40 160 C 160 90, 320 200, 600 75"
            stroke="url(#waveGrad1)"
            strokeWidth="1"
          />
          <path
            d="M80 185 C 210 110, 360 190, 600 105"
            stroke="url(#waveGrad1)"
            strokeWidth="0.8"
          />
          <path
            d="M140 120 C 260 65, 410 140, 600 45"
            stroke="url(#waveGrad2)"
            strokeWidth="0.8"
          />
          <defs>
            <linearGradient id="waveGrad1" x1="0" y1="0" x2="600" y2="0">
              <stop offset="0%" stopColor="#6D5DF6" stopOpacity="0" />
              <stop offset="60%" stopColor="#6D5DF6" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id="waveGrad2" x1="0" y1="0" x2="600" y2="0">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0" />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.4" />
            </linearGradient>
          </defs>
        </svg>

        {/* Ambient Halo */}
        <div className="absolute -right-10 -top-12 w-72 h-72 rounded-full bg-[#6D5DF6]/15 blur-3xl" />

        {/* Luminous Violet-Cobalt Orb matching top-right screenshot element */}
        <div
          className="hidden sm:block absolute right-8 top-6 w-16 h-16 md:w-20 md:h-20 rounded-full shadow-[0_0_55px_rgba(99,102,241,0.55)]"
          style={{
            background:
              "radial-gradient(circle at 32% 30%, #E0E7FF 0%, #818CF8 28%, #5B21B6 68%, #1E1B4B 100%)",
          }}
        />
      </div>

      {/* Main Hero Content */}
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          {/* Clean Brand Lockup with Given Logo */}
          <div className="flex items-center gap-3 mb-3">
            <img
              src="/assets/aistudio/1797257405174_caaee118.png"
              alt="Dream AI"
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-lg object-cover border border-white/15"
            />
            <span className="font-display text-sm font-semibold tracking-wide text-[#CBD5E1] whitespace-nowrap">
              Dream AI
            </span>
            {activeSectionTitle && (
              <>
                <span className="text-[#475569]" aria-hidden="true">
                  ·
                </span>
                <span className="text-sm text-[#94A3B8] whitespace-nowrap">
                  {activeSectionTitle}
                </span>
              </>
            )}
          </div>

          <h1 className="font-display text-2xl sm:text-3xl md:text-[34px] font-semibold tracking-tight text-white flex items-center gap-2.5 text-balance">
            <span>{greeting}</span>
            <Sparkles className="w-6 h-6 text-[#8B7CF8] shrink-0" />
          </h1>
          <p className="mt-1.5 text-[15px] text-[#94A3B8] leading-relaxed max-w-xl">
            Dream AI is ready to help you study clearly, filter data fast, and
            draft thoughtful replies.
          </p>
        </div>

        {/* Functional Quick Ask Input */}
        <form
          onSubmit={handleSubmit}
          className="w-full lg:w-[390px] shrink-0 flex items-center gap-2 bg-[#0B0E1B]/85 border border-white/[0.1] focus-within:border-[#6D5DF6]/70 rounded-xl px-3.5 py-2 transition-colors"
        >
          <Sparkles className="w-4 h-4 text-[#7C6CF9] shrink-0" />
          <input
            type="text"
            value={quickInput}
            onChange={(e) => setQuickInput(e.target.value)}
            placeholder="Ask Dream AI a doubt, task, or search..."
            aria-label="Ask Dream AI"
            className="w-full bg-transparent text-sm text-[#F1F3FA] placeholder-[#64748B] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!quickInput.trim()}
            aria-label="Send prompt to Dream AI"
            className="shrink-0 w-8 h-8 rounded-lg bg-[#6D5DF6] hover:bg-[#5B4CE6] disabled:opacity-40 disabled:hover:bg-[#6D5DF6] text-white flex items-center justify-center transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </header>
  );
};
