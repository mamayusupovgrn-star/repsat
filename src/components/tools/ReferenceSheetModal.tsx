import { MATH_REFERENCE_SECTIONS } from "../../data/reference-sheet-data";
import { MathText } from "../exam/MathText";
import { FloatingPanel, PANEL_TOP, type PanelPlace } from "./FloatingPanel";

export interface ReferenceSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  zIndex?: number;
  onBringToFront?: () => void;
  onPlace?: (place: PanelPlace | null) => void;
  /** As in FloatingPanel: where the open calculator is, and whether the sheet is on top of it */
  other?: PanelPlace | null;
  onTop?: boolean;
}

const WIDTH = 560;
/** From here on there is room for the sheet to the left of the question */
const WIDE = 1920;
/** The least the sheet can be read in, and what the question keeps beside the two of them (LEAST_ROOM in SplitPane) */
const LEAST_WIDTH = 280;
const QUESTION = 400;
const GAP = 16;

/** Where the sheet floats: on the calculator's side, or between it and the question when both are open and fit */
function placeSheet(calculator: PanelPlace | null): { x: number; y: number; width: number } {
  if (window.innerWidth >= WIDE) return { x: 24, y: PANEL_TOP, width: WIDTH };
  const alone = { x: window.innerWidth - WIDTH - 24, y: 130, width: WIDTH };
  if (!calculator || !("left" in calculator) || calculator.right <= alone.x) return alone;
  const width = Math.min(WIDTH, calculator.left - GAP - QUESTION);
  return width < LEAST_WIDTH ? alone : { x: calculator.left - GAP - width, y: PANEL_TOP, width };
}

export function ReferenceSheetModal({
  isOpen,
  onClose,
  zIndex,
  onBringToFront,
  onPlace,
  other = null,
  onTop,
}: ReferenceSheetModalProps) {
  return (
    <FloatingPanel
      title="Math Reference Sheet"
      isOpen={isOpen}
      defaultWidth={placeSheet(other).width}
      initialPosition={() => placeSheet(other)}
      zIndex={zIndex}
      onBringToFront={onBringToFront}
      onClose={onClose}
      onPlace={onPlace}
      other={other}
      onTop={onTop}
    >
      <div className="@container max-h-[var(--tool-height,62vh)] space-y-5 overflow-y-auto px-5 py-4">
        {MATH_REFERENCE_SECTIONS.map((section) => (
          <section key={section.id} aria-labelledby={`ref-sec-${section.id}`}>
            <h3
              id={`ref-sec-${section.id}`}
              className="border-b border-[var(--color-border-subtle)] pb-1.5 text-[14px] font-bold tracking-wide text-[var(--color-brand-navy)] uppercase"
            >
              {section.title}
            </h3>

            <div className="mt-3 grid grid-cols-1 gap-3 @md:grid-cols-2">
              {section.items.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-3"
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
                      <p className="font-math text-[14px] leading-[1.45] text-[var(--color-text-primary)]">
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
