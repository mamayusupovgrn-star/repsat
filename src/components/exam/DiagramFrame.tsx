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
      <figure className="rounded-[12px] border border-[rgba(15,23,42,0.08)] bg-[#F8FAFC] p-3.5 shadow-[inset_0_1px_0_0_#FFFFFF]">
        <figcaption className="mb-2.5 text-[14px] font-bold text-[#0F172A]">
          <MathText text={caption || asset.title} />
        </figcaption>

        <div className="overflow-x-auto rounded-[8px] border border-[rgba(15,23,42,0.06)] bg-white">
          <table
            aria-label={asset.altText}
            className="w-full border-collapse text-left text-[14px]"
          >
            <thead>
              <tr className="border-b border-[rgba(15,23,42,0.10)] bg-[#EFF6FF]">
                {headers.map((header, hIdx) => (
                  <th
                    key={hIdx}
                    scope="col"
                    className="px-3 py-2 font-bold text-[#0F172A]"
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
                  className="border-b border-[rgba(15,23,42,0.06)] last:border-b-0 even:bg-[#F8FAFC]"
                >
                  {row.map((cell, cellIdx) => (
                    <td
                      key={cellIdx}
                      className="px-3 py-2 text-[#0F172A] [font-variant-numeric:tabular-nums]"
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
      <figure className="rounded-[12px] border border-[rgba(15,23,42,0.08)] bg-[#F8FAFC] p-4 shadow-[inset_0_1px_0_0_#FFFFFF]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <figcaption className="text-[14px] font-bold text-[#0F172A]">
            {asset.title}
          </figcaption>

          {asset.zoomable && (
            <button
              ref={zoomButtonRef}
              type="button"
              onClick={() => onZoom?.(asset, zoomButtonRef.current)}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[12px] lg-btn-secondary px-3 py-1.5 text-[13px] font-medium"
            >
              <ZoomIn size={16} strokeWidth={2} aria-hidden="true" />
              <span>Zoom diagram</span>
            </button>
          )}
        </div>

        <div
          role="img"
          aria-label={asset.altText}
          className="flex justify-center overflow-x-auto rounded-[10px] border border-[rgba(15,23,42,0.06)] bg-white p-3 [&_svg]:h-auto [&_svg]:max-w-full"
          dangerouslySetInnerHTML={{ __html: asset.svgMarkup }}
        />
      </figure>
    );
  }

  return null;
}
