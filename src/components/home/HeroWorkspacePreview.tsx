import { Calculator, Highlighter } from "lucide-react";

/**
 * Purely decorative Liquid Glass miniature preview of RepSAT's split-screen
 * exam workspace shown in the right column of the V1.2 Hero.
 */
export function HeroWorkspacePreview() {
  return (
    <div aria-hidden="true" className="lg-preview-stage select-none">
      <div className="lg-preview-orb-cobalt" />
      <div className="lg-preview-orb-sky" />

      <div className="lg-preview-frame p-3.5 sm:p-4">
        {/* Top Mini Chrome Bar */}
        <div className="flex items-center justify-between gap-3 border-b border-[rgba(15,23,42,0.06)] pb-3">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-slate-900/15" />
            <span className="h-2 w-2 rounded-full bg-slate-900/10" />
            <span className="h-2 w-2 rounded-full bg-slate-900/10" />
          </div>

          <span className="lg-tabular inline-flex items-center rounded-full border border-[rgba(15,23,42,0.07)] bg-[rgba(15,23,42,0.045)] px-2.5 py-0.5 text-[12px] font-semibold leading-tight text-[#0F172A]">
            28:14
          </span>

          <div className="flex items-center gap-1.5">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-[7px] border border-[rgba(15,23,42,0.07)] bg-white/80 text-[#334155]">
              <Highlighter size={13} strokeWidth={2} />
            </span>
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-[7px] border border-[rgba(15,23,42,0.07)] bg-white/80 text-[#334155]">
              <Calculator size={13} strokeWidth={2} />
            </span>
          </div>
        </div>

        {/* 2-Column Mini Split Workspace */}
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {/* Left Frosted Paper Passage Pane */}
          <div className="lg-preview-pane">
            <div className="space-y-2.5">
              <div className="h-2 w-[88%] rounded-full bg-[#0F172A]/12" />
              <div
                className="h-2.5 w-[94%] rounded-[3px]"
                style={{
                  backgroundColor: "rgba(253, 224, 71, 0.45)",
                  borderBottom: "2px solid #EAB308",
                }}
              />
              <div className="h-2 w-[78%] rounded-full bg-[#0F172A]/10" />
              <div
                className="h-2.5 w-[82%] rounded-[3px]"
                style={{
                  backgroundColor: "rgba(253, 224, 71, 0.45)",
                  borderBottom: "2px solid #EAB308",
                }}
              />
              <div className="h-2 w-[91%] rounded-full bg-[#0F172A]/10" />
              <div className="h-2 w-[64%] rounded-full bg-[#0F172A]/10" />
            </div>
          </div>

          {/* Right Frosted Paper Question Pane */}
          <div className="lg-preview-pane">
            <div className="space-y-1.5 border-b border-[rgba(15,23,42,0.06)] pb-2.5">
              <div className="h-2 w-[90%] rounded-full bg-[#0F172A]/16" />
              <div className="h-2 w-[62%] rounded-full bg-[#0F172A]/12" />
            </div>

            <div className="mt-2.5 space-y-1.5">
              {/* Option A */}
              <div className="flex items-center gap-2 rounded-[8px] border border-[rgba(15,23,42,0.09)] bg-white/90 px-2 py-1.5">
                <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-[rgba(15,23,42,0.20)] text-[10px] font-bold text-[#334155]">
                  A
                </span>
                <span className="h-1.5 flex-1 rounded-full bg-[#0F172A]/12" />
              </div>

              {/* Option B (Selected) */}
              <div className="flex items-center gap-2 rounded-[8px] border border-[#2563EB] bg-[#EFF6FF] px-2 py-1.5">
                <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-[10px] font-bold text-white">
                  B
                </span>
                <span className="h-1.5 flex-1 rounded-full bg-[#2563EB]/30" />
              </div>

              {/* Option C (Crossed Out) */}
              <div className="relative flex items-center gap-2 rounded-[8px] border border-[rgba(15,23,42,0.08)] bg-[#F8FAFC] px-2 py-1.5 opacity-45">
                <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-[rgba(15,23,42,0.20)] text-[10px] font-bold text-[#475569]">
                  C
                </span>
                <span className="h-1.5 flex-1 rounded-full bg-[#0F172A]/14" />
                <span className="pointer-events-none absolute left-2 right-2 top-1/2 h-[1.5px] -translate-y-1/2 bg-[#475569]/75" />
              </div>

              {/* Option D */}
              <div className="flex items-center gap-2 rounded-[8px] border border-[rgba(15,23,42,0.09)] bg-white/90 px-2 py-1.5">
                <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-[rgba(15,23,42,0.20)] text-[10px] font-bold text-[#334155]">
                  D
                </span>
                <span className="h-1.5 flex-1 rounded-full bg-[#0F172A]/12" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom-Right Floating Glass Equation Chip */}
      <div className="lg-preview-chip inline-flex items-center gap-2.5">
        <span className="inline-flex items-center rounded-[7px] border border-[rgba(37,99,235,0.18)] bg-[#EFF6FF] px-1.5 py-0.5 text-[11px] font-semibold italic text-[#2563EB] [font-family:'STIX_Two_Text',serif]">
          f(x)
        </span>
        <span className="lg-tabular text-[12px] font-semibold tracking-tight text-[#0F172A]">
          3x + 7 = 22
        </span>
      </div>
    </div>
  );
}
