import { useRef } from "react";
import { ZoomIn } from "lucide-react";
import type { QuestionAsset } from "../../data/schemas/question-schema";
import { MathText } from "./MathText";

export interface DiagramFrameProps {
  asset: QuestionAsset;
  onZoom?: (asset: QuestionAsset, triggerElement?: HTMLElement | null) => void;
}

export function DiagramFrame({ asset, onZoom }: DiagramFrameProps) {
  const zoomButtonRef = useRef<HTMLButtonElement>(null);

  if (asset.kind === "table" && asset.tableData) {
    const { caption, headers, rows } = asset.tableData;
    return (
      <figure className="rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-page)] p-3.5">
        <figcaption className="mb-2.5 text-[14px] font-bold text-[var(--color-brand-navy)]">
          <MathText text={caption || asset.title} />
        </figcaption>

        <div className="overflow-x-auto">
          <table
            aria-label={asset.altText}
            className="w-full border-collapse text-left text-[14px]"
          >
            <thead>
              <tr className="border-b border-[var(--color-border-control)] bg-[var(--color-brand-soft)]">
                {headers.map((header, hIdx) => (
                  <th
                    key={hIdx}
                    scope="col"
                    className="px-3 py-2 font-bold text-[var(--color-brand-navy)]"
                  >
                    <MathText text={header} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIdx) => (
                <tr
                  key={rowIdx}
                  className="border-b border-[var(--color-border-subtle)] last:border-b-0 odd:bg-[var(--color-bg-surface)]"
                >
                  {row.map((cell, cellIdx) => (
                    <td
                      key={cellIdx}
                      className="px-3 py-2 text-[var(--color-text-primary)] [font-variant-numeric:tabular-nums]"
                    >
                      <MathText text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </figure>
    );
  }

  if (asset.kind === "svg" && asset.svgMarkup) {
    return (
      <figure className="rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-page)] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <figcaption className="text-[14px] font-bold text-[var(--color-brand-navy)]">
            {asset.title}
          </figcaption>

          {asset.zoomable && (
            <button
              ref={zoomButtonRef}
              type="button"
              onClick={() => onZoom?.(asset, zoomButtonRef.current)}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-2.5 py-1.5 text-[13px] font-medium text-[var(--color-brand-navy)] transition-colors hover:bg-[var(--color-brand-soft)]"
            >
              <ZoomIn size={16} strokeWidth={2} aria-hidden="true" />
              <span>Zoom diagram</span>
            </button>
          )}
        </div>

        <div
          role="img"
          aria-label={asset.altText}
          className="flex justify-center overflow-x-auto rounded-[6px] bg-[var(--color-bg-surface)] p-3 [&_svg]:h-auto [&_svg]:max-w-full"
          dangerouslySetInnerHTML={{ __html: asset.svgMarkup }}
        />
      </figure>
    );
  }

  return null;
}
