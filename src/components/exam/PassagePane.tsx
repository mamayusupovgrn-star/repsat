import type { QuestionAsset } from "../../data/schemas/question-schema";
import { MathText } from "./MathText";

export interface PassagePaneProps {
  passage?: string;
  assets?: QuestionAsset[];
}

export function PassagePane({ passage, assets }: PassagePaneProps) {
  const paragraphs = passage
    ? passage.split("\n\n").filter((p) => p.length > 0)
    : [];

  return (
    <div className="space-y-5">
      {paragraphs.length > 0 && (
        <div className="space-y-4">
          {paragraphs.map((paragraph, idx) => (
            <p
              key={idx}
              className="font-[var(--font-reading)] text-[1.0625rem] font-normal leading-[1.7] text-[var(--color-text-primary)]"
            >
              <MathText text={paragraph} />
            </p>
          ))}
        </div>
      )}

      {assets &&
        assets.length > 0 &&
        assets.map((asset) => {
          if (asset.kind === "table" && asset.tableData) {
            return (
              <div key={asset.id} className="w-full overflow-x-auto">
                <table className="w-full border-collapse">
                  <caption className="mb-2 text-left text-[14px] font-medium text-[var(--color-brand-navy)]">
                    {asset.tableData.caption}
                  </caption>
                  <thead>
                    <tr className="bg-[var(--color-brand-soft)]">
                      {asset.tableData.headers.map((header, hIdx) => (
                        <th
                          key={hIdx}
                          scope="col"
                          className="border border-[var(--color-border-subtle)] px-3 py-2 text-left text-[14px] font-bold text-[var(--color-brand-navy)]"
                        >
                          <MathText text={header} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {asset.tableData.rows.map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        className="bg-[var(--color-bg-surface)]"
                      >
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className="border border-[var(--color-border-subtle)] px-3 py-2 text-[14px] font-normal text-[var(--color-text-primary)]"
                          >
                            <MathText text={cell} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }

          if (asset.kind === "svg" && asset.svgMarkup) {
            return (
              <figure
                key={asset.id}
                className="rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-4"
              >
                <div
                  role="img"
                  aria-label={asset.altText}
                  className="flex justify-center overflow-x-auto [&_svg]:h-auto [&_svg]:max-w-full"
                  dangerouslySetInnerHTML={{ __html: asset.svgMarkup }}
                />
                <figcaption className="mt-2 text-center text-[13px] font-medium text-[var(--color-text-secondary)]">
                  {asset.title}
                </figcaption>
              </figure>
            );
          }

          return null;
        })}
    </div>
  );
}
