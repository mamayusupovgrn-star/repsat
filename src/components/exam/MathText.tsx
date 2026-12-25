import { Fragment } from "react";
import katex from "katex";

export interface MathTextProps {
  text: string;
}

interface TextSegment {
  type: "text" | "inline" | "display";
  content: string;
}

function tokenizeMathText(input: string): TextSegment[] {
  const segments: TextSegment[] = [];
  let i = 0;
  let textStart = 0;

  const flushText = (end: number) => {
    if (end > textStart) {
      segments.push({ type: "text", content: input.slice(textStart, end) });
    }
  };

  while (i < input.length) {
    if (input[i] === "$" && input[i + 1] === "$") {
      const closeIdx = input.indexOf("$$", i + 2);
      if (closeIdx > i + 2) {
        flushText(i);
        segments.push({
          type: "display",
          content: input.slice(i + 2, closeIdx).trim(),
        });
        i = closeIdx + 2;
        textStart = i;
        continue;
      }
      i += 2;
      continue;
    }

    if (input[i] === "$") {
      // \$ inside math is a dollar sign, not the end of the math
      let closeIdx = input.indexOf("$", i + 1);
      while (closeIdx > 0 && input[closeIdx - 1] === "\\") closeIdx = input.indexOf("$", closeIdx + 1);
      if (closeIdx > i + 1) {
        const inner = input.slice(i + 1, closeIdx);
        if (!inner.includes("\n")) {
          flushText(i);
          segments.push({ type: "inline", content: inner.trim() });
          i = closeIdx + 1;
          textStart = i;
          continue;
        }
      }
    }

    i += 1;
  }

  flushText(input.length);
  return segments;
}

export function MathText({ text }: MathTextProps) {
  const segments = tokenizeMathText(text);

  return (
    <>
      {segments.map((seg, idx) => {
        if (seg.type === "text") {
          return <Fragment key={idx}>{seg.content}</Fragment>;
        }

        const isDisplay = seg.type === "display";
        const html = katex.renderToString(seg.content, {
          displayMode: isDisplay,
          throwOnError: false,
          strict: "warn",
        });

        if (isDisplay) {
          return (
            <span
              key={idx}
              style={{
                display: "block",
                margin: "12px 0",
                overflowX: "auto",
                overflowY: "visible",
                padding: "4px 0",
              }}
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }

        return (
          <span
            key={idx}
            style={{
              display: "inline-block",
              overflow: "visible",
            }}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      })}
    </>
  );
}
