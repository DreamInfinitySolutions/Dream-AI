import React, { useMemo, useState } from "react";
import DOMPurify from "dompurify";
import {
  Layers,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Download,
  Sparkles,
  Type,
  Palette,
  BookOpen,
} from "lucide-react";
import { DEFAULT_STUDY_SVG } from "../data/dreamData";
import { SvgLayerInfo, SvgTextNodeInfo } from "../types/dream";

interface StudyLayersViewProps {
  onAskTutor: (topicPrompt: string) => void;
}

function sanitizeSvgString(raw: string): string {
  return DOMPurify.sanitize(raw, { USE_PROFILES: { svg: true } });
}

function inspectSvg(svgMarkup: string): {
  sanitized: string;
  layers: SvgLayerInfo[];
  textNodes: SvgTextNodeInfo[];
} {
  const sanitized = sanitizeSvgString(svgMarkup);
  const parser = new DOMParser();
  const doc = parser.parseFromString(sanitized, "image/svg+xml");
  const svgEl = doc.querySelector("svg");

  if (!svgEl) {
    return { sanitized, layers: [], textNodes: [] };
  }

  const gElements = Array.from(svgEl.children).filter(
    (el) => el.tagName.toLowerCase() === "g"
  );

  const layers: SvgLayerInfo[] = gElements.map((g, idx) => {
    const id = g.getAttribute("id") || `layer-${idx + 1}`;
    const label = g.getAttribute("data-layer") || id;
    const display = g.getAttribute("display");
    const visible = display !== "none";

    const firstShape = g.querySelector("rect, path, circle, ellipse, polygon");
    const fillColor =
      firstShape?.getAttribute("stroke") ||
      firstShape?.getAttribute("fill") ||
      "#6D5DF6";

    return {
      id,
      label,
      visible,
      fillColor: /^#[0-9A-Fa-f]{6}$/.test(fillColor) ? fillColor : "#6D5DF6",
    };
  });

  const allTextEls = Array.from(svgEl.querySelectorAll("text"));
  const textNodes: SvgTextNodeInfo[] = allTextEls.map((t, index) => {
    const parentG = t.closest("g");
    return {
      index,
      text: t.textContent ?? "",
      layerId: parentG?.getAttribute("id") || "root",
    };
  });

  return { sanitized, layers, textNodes };
}

function mutateSvg(
  svgMarkup: string,
  updater: (svgEl: SVGSVGElement) => void
): string {
  const sanitized = sanitizeSvgString(svgMarkup);
  const parser = new DOMParser();
  const doc = parser.parseFromString(sanitized, "image/svg+xml");
  const svgEl = doc.querySelector("svg") as SVGSVGElement | null;
  if (!svgEl) return sanitized;
  updater(svgEl);
  const serialized = new XMLSerializer().serializeToString(svgEl);
  return sanitizeSvgString(serialized);
}

const ACCENT_PRESETS = ["#6D5DF6", "#38BDF8", "#A78BFA", "#34D399", "#F472B6"];

export const StudyLayersView: React.FC<StudyLayersViewProps> = ({
  onAskTutor,
}) => {
  const [svgMarkup, setSvgMarkup] = useState<string>(() =>
    sanitizeSvgString(DEFAULT_STUDY_SVG)
  );
  const [topicInput, setTopicInput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);

  const { sanitized, layers, textNodes } = useMemo(
    () => inspectSvg(svgMarkup),
    [svgMarkup]
  );

  const handleGenerateSvg = async (e: React.FormEvent) => {
    e.preventDefault();
    const topic = topicInput.trim();
    if (!topic || isGenerating) return;
    setIsGenerating(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/dream-ai/study-svg", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate layered study SVG.");
      }
      const clean = sanitizeSvgString(data.svg || "");
      setSvgMarkup(clean);
      setSelectedLayerId(null);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not generate SVG diagram."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleLayerVisibility = (layerId: string) => {
    setSvgMarkup((prev) =>
      mutateSvg(prev, (svgEl) => {
        const g = Array.from(svgEl.children).find(
          (el) =>
            el.tagName.toLowerCase() === "g" &&
            (el.getAttribute("id") || "") === layerId
        );
        if (!g) return;
        const hidden = g.getAttribute("display") === "none";
        if (hidden) {
          g.removeAttribute("display");
        } else {
          g.setAttribute("display", "none");
        }
      })
    );
  };

  const moveLayer = (index: number, direction: -1 | 1) => {
    setSvgMarkup((prev) =>
      mutateSvg(prev, (svgEl) => {
        const gNodes = Array.from(svgEl.children).filter(
          (el) => el.tagName.toLowerCase() === "g"
        );
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= gNodes.length) return;
        const current = gNodes[index];
        const target = gNodes[targetIndex];
        if (direction === -1) {
          svgEl.insertBefore(current, target);
        } else {
          svgEl.insertBefore(target, current);
        }
      })
    );
  };

  const updateLayerColor = (layerId: string, color: string) => {
    setSvgMarkup((prev) =>
      mutateSvg(prev, (svgEl) => {
        const g = Array.from(svgEl.children).find(
          (el) =>
            el.tagName.toLowerCase() === "g" &&
            (el.getAttribute("id") || "") === layerId
        );
        if (!g) return;
        const shapes = g.querySelectorAll(
          "rect, path, circle, ellipse, polygon, line"
        );
        shapes.forEach((shape) => {
          if (shape.hasAttribute("stroke")) {
            shape.setAttribute("stroke", color);
          } else if (shape.hasAttribute("fill")) {
            shape.setAttribute("fill", color);
          }
        });
      })
    );
  };

  const updateTextCopy = (textIndex: number, nextValue: string) => {
    setSvgMarkup((prev) =>
      mutateSvg(prev, (svgEl) => {
        const texts = svgEl.querySelectorAll("text");
        if (texts[textIndex]) {
          texts[textIndex].textContent = nextValue;
        }
      })
    );
  };

  const handleExportSvg = () => {
    const blob = new Blob([sanitized], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "dream-ai-study-diagram.svg";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Generator & Export Toolbar */}
      <section className="rounded-2xl bg-[#121526] border border-white/[0.07] p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#8B7CF8]" />
              <h2 className="font-display text-[15px] font-semibold text-white">
                Study Brief &amp; Editable Layer Studio
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Generate structured study diagrams, toggle or reorder &lt;g&gt;
              layers, edit text labels live, restyle colors, and export .svg.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                onAskTutor(
                  `Explain "${
                    topicInput.trim() || "Active Recall and Dual Coding"
                  }" step-by-step for a student.`
                )
              }
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#181C32] hover:bg-[#202644] border border-white/[0.08] text-xs font-medium text-[#E2E8F0] transition-colors whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#9D8DFB]" />
              <span>Explain Topic Step-by-Step</span>
            </button>

            <button
              type="button"
              onClick={handleExportSvg}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#201D42] hover:bg-[#292554] border border-[#6D5DF6]/35 text-xs font-medium text-[#D2C9FF] transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export .SVG</span>
            </button>
          </div>
        </div>

        <form
          onSubmit={handleGenerateSvg}
          className="mt-4 flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={topicInput}
            onChange={(e) => setTopicInput(e.target.value)}
            placeholder="Enter any study topic (e.g. Binary Search Tree, Photosynthesis, HTTP Lifecycle)..."
            className="flex-1 rounded-xl bg-[#0D101D] border border-white/[0.08] focus:border-[#6D5DF6]/70 px-4 py-2.5 text-sm text-white placeholder-[#64748B] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!topicInput.trim() || isGenerating}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#6D5DF6] hover:bg-[#5B4CE6] disabled:opacity-45 text-xs sm:text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {isGenerating ? "Building Layers..." : "Generate Layered SVG"}
            </span>
          </button>
        </form>

        {errorMsg && (
          <div
            role="alert"
            className="mt-3 rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-xs text-rose-200"
          >
            {errorMsg}
          </div>
        )}
      </section>

      {/* Canvas + Layer Inspector Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Live Sanitized SVG Canvas */}
        <section className="lg:col-span-7 rounded-2xl bg-[#121526] border border-white/[0.07] p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-[#94A3B8]">
              Interactive Diagram Canvas
            </span>
            <span className="text-xs font-mono-tabular text-[#64748B]">
              {layers.length} layers · {textNodes.length} text labels
            </span>
          </div>

          <div
            className="flex-1 rounded-xl bg-[#0B0D17] border border-white/[0.06] p-3 flex items-center justify-center overflow-hidden min-h-[340px] [&_svg]:w-full [&_svg]:h-auto [&_svg]:max-h-[440px]"
            dangerouslySetInnerHTML={{ __html: sanitized }}
          />
        </section>

        {/* Layer Controls & Live Text Editor */}
        <aside className="lg:col-span-5 space-y-5">
          {/* Layer Stack */}
          <section className="rounded-2xl bg-[#121526] border border-white/[0.07] p-5">
            <div className="flex items-center gap-2 mb-3">
              <Palette className="w-4 h-4 text-[#8B95B5]" />
              <h3 className="font-display text-sm font-semibold text-white">
                Layer Stack (&lt;g&gt;)
              </h3>
            </div>

            {layers.length === 0 ? (
              <p className="text-xs text-[#7C85A3]">
                No &lt;g&gt; layer groups detected in this diagram.
              </p>
            ) : (
              <div className="space-y-2">
                {layers.map((layer, idx) => {
                  const isSelected = selectedLayerId === layer.id;
                  return (
                    <div
                      key={layer.id}
                      className={`rounded-xl border px-3 py-2.5 transition-colors ${
                        isSelected
                          ? "bg-[#1C213D] border-[#6D5DF6]/50"
                          : "bg-[#171B30] border-white/[0.05]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedLayerId(isSelected ? null : layer.id)
                          }
                          className="text-left text-xs font-medium text-white truncate flex-1"
                        >
                          {layer.label}
                        </button>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => moveLayer(idx, -1)}
                            disabled={idx === 0}
                            title="Move layer back"
                            className="p-1 rounded-md text-[#8B95B5] hover:text-white disabled:opacity-30"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveLayer(idx, 1)}
                            disabled={idx === layers.length - 1}
                            title="Move layer forward"
                            className="p-1 rounded-md text-[#8B95B5] hover:text-white disabled:opacity-30"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleLayerVisibility(layer.id)}
                            title={
                              layer.visible ? "Hide layer" : "Show layer"
                            }
                            className="p-1 rounded-md text-[#9D8DFB] hover:text-white"
                          >
                            {layer.visible ? (
                              <Eye className="w-3.5 h-3.5" />
                            ) : (
                              <EyeOff className="w-3.5 h-3.5 text-[#64748B]" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Quick Color Restyle Swatches */}
                      <div className="mt-2 flex items-center gap-1.5">
                        <span className="text-[11px] text-[#7C85A3] mr-1">
                          Color:
                        </span>
                        {ACCENT_PRESETS.map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => updateLayerColor(layer.id, hex)}
                            aria-label={`Set ${layer.label} color to ${hex}`}
                            className="w-4 h-4 rounded-full border border-white/20 hover:scale-110 transition-transform"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                        <input
                          type="color"
                          value={layer.fillColor}
                          onChange={(e) =>
                            updateLayerColor(layer.id, e.target.value)
                          }
                          aria-label={`Custom color for ${layer.label}`}
                          className="w-5 h-5 rounded bg-transparent border-0 cursor-pointer"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Live Text Editor */}
          <section className="rounded-2xl bg-[#121526] border border-white/[0.07] p-5">
            <div className="flex items-center gap-2 mb-3">
              <Type className="w-4 h-4 text-[#8B95B5]" />
              <h3 className="font-display text-sm font-semibold text-white">
                Editable Text Labels (&lt;text&gt;)
              </h3>
            </div>

            {textNodes.length === 0 ? (
              <p className="text-xs text-[#7C85A3]">
                No &lt;text&gt; elements found in this diagram.
              </p>
            ) : (
              <div className="space-y-2 max-h-[210px] overflow-y-auto pr-1">
                {textNodes.map((node) => (
                  <div key={node.index} className="flex items-center gap-2">
                    <span className="text-[11px] font-mono-tabular text-[#64748B] w-5 shrink-0">
                      {node.index + 1}.
                    </span>
                    <input
                      type="text"
                      value={node.text}
                      onChange={(e) =>
                        updateTextCopy(node.index, e.target.value)
                      }
                      aria-label={`Edit label ${node.index + 1}`}
                      className="flex-1 rounded-lg bg-[#0D101D] border border-white/[0.08] focus:border-[#6D5DF6]/70 px-3 py-1.5 text-xs text-white focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
};
