import { MATH_REFERENCE_SECTIONS } from "../../data/reference-sheet-data";
import { MathText } from "../exam/MathText";
import { FloatingPanel } from "./FloatingPanel";

export interface ReferenceSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  zIndex?: number;
  onBringToFront?: () => void;
}

export function ReferenceSheetModal({
  isOpen,
  onClose,
  zIndex,
  onBringToFront,
}: ReferenceSheetModalProps) {
  return (
    <FloatingPanel
      title="Math Reference Sheet"
      isOpen={isOpen}
      defaultWidth={560}
      initialPosition={{ x: 40, y: 76 }}
      zIndex={zIndex}
      onBringToFront={onBringToFront}
      onClose={onClose}
    >
      <div className="space-y-5 px-5 py-4 md:max-h-[62vh] md:overflow-y-auto">
        {MATH_REFERENCE_SECTIONS.map((section) => (
          <section key={section.id} aria-labelledby={`ref-sec-${section.id}`}>
            <h3
              id={`ref-sec-${section.id}`}
              className="border-b border-[var(--color-border-subtle)] pb-1.5 text-[14px] font-bold tracking-wide text-[var(--color-brand-navy)] uppercase"
            >
              {section.title}
            </h3>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {section.items.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-[12px] border border-[rgba(15,23,42,0.08)] bg-[rgba(255,255,255,0.78)] p-3 shadow-[inset_0_1px_0_0_#FFFFFF]"
                >
                  <div>
                    <h4 className="text-[14px] font-bold text-[var(--color-brand-navy)]">
                      {item.title}
                    </h4>

                    {item.svgMarkup && (
                      <div
                        role="img"
                        aria-label={item.altText}
                        className="mt-2 flex justify-center overflow-x-auto [&_svg]:h-auto [&_svg]:max-w-full"
                        dangerouslySetInnerHTML={{ __html: item.svgMarkup }}
                      />
                    )}
                  </div>

                  <div className="mt-2.5 space-y-1">
                    {item.formulas.map((formula, idx) => (
                      <p
                        key={idx}
                        className="text-[15px] font-semibold text-[var(--color-text-primary)]"
                      >
                        <MathText text={formula} />
                      </p>
                    ))}

                    {item.caption && (
                      <p className="font-[var(--font-math-support)] text-[14px] leading-[1.45] text-[var(--color-text-primary)]">
                        <MathText text={item.caption} />
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </FloatingPanel>
  );
}
