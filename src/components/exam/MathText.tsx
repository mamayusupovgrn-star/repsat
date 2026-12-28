import { Fragment, useEffect, useState, type ReactNode } from "react";
import { plainMath } from "../practice/snippet";
import { loadMath, mathCode } from "./katex";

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
        // "costs $14 and $45": a $ after a space, or right before a digit, starts a price and can't end math
        const price = /\s$/.test(inner) || /\d/.test(input[closeIdx + 1] ?? "");
        if (!price && !inner.includes("\n")) {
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

/** Characters of TeX. Longer math wraps with the text around it; shorter math such as "x = 2" stays whole */
const LONG_MATH = 24;

function MathNode({ content, display }: { content: string; display: boolean }) {
  // Pages with math wait for this code before they open, so it is nearly always here
  const [katex, setKatex] = useState(mathCode);
  useEffect(() => {
    if (katex) return;
    let left = false;
    const show = () => !left && setKatex(mathCode);
    const wait = loadMath();
    if (wait) wait.then(show, () => {});
    else show();
    return () => {
      left = true;
    };
  }, [katex]);
  if (!katex) return <span className={display ? "math-line" : undefined}>{plainMath(content)}</span>;

  const long = !display && content.length > LONG_MATH;
  let html = katex.renderToString(content, {
    displayMode: display,
    throwOnError: false,
    strict: "warn",
  });
  // Break only between the parts of long math, never between its end and the full stop after it
  if (long) html = html.replaceAll('</span><span class="katex-base">', '</span><wbr><span class="katex-base">');

  if (display) return <span className="math-line" dangerouslySetInnerHTML={{ __html: html }} />;

  return (
    <span
      style={
        long
          ? { display: "inline", whiteSpace: "nowrap" }
          : { display: "inline-block", overflow: "visible", whiteSpace: "normal" }
      }
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function MathText({ text }: MathTextProps) {
  const segments = tokenizeMathText(text);
  const out: ReactNode[] = [];
  // Inline math and the text that touches it, such as "$x$-coordinate," or "($a$,"
  let run: ReactNode[] = [];

  const endRun = () => {
    if (run.length > 1) {
      out.push(<span style={{ whiteSpace: "nowrap" }}>{run.map((node, i) => <Fragment key={i}>{node}</Fragment>)}</span>);
    } else {
      out.push(...run);
    }
    run = [];
  };

  segments.forEach((seg, i) => {
    if (seg.type === "inline") {
      run.push(<MathNode content={seg.content} display={false} />);
      return;
    }
    if (seg.type === "display") {
      endRun();
      out.push(<MathNode content={seg.content} display />);
      return;
    }
    let rest = seg.content;
    if (run.length > 0) {
      const head = /^\S*/.exec(rest)![0];
      if (head) run.push(head);
      rest = rest.slice(head.length);
      if (!rest) return;
      endRun();
    }
    const tail = segments[i + 1]?.type === "inline" ? /\S*$/.exec(rest)![0] : "";
    out.push(rest.slice(0, rest.length - tail.length));
    if (tail) run.push(tail);
  });
  endRun();

  return (
    <>
      {out.map((node, i) => (
        <Fragment key={i}>{node}</Fragment>
      ))}
    </>
  );
}
