import { formatDurationReadable } from "./ModuleSummaryScreen";

export interface ResultCardData {
  moduleTitle: string;
  timingMode: "timed" | "untimed";
  correctCount: number;
  totalQuestions: number;
  accuracyPercent: number;
  elapsedSeconds: number;
  isNewBest: boolean;
}

const INK = "#0b1033";
const SIGNAL = "#fedb00";
const DISPLAY = '"Big Shoulders Variable", "Arial Narrow", sans-serif';
const UI = '"Public Sans Variable", system-ui, sans-serif';

/** Draws a 1080×1350 (4:5, story- and feed-friendly) result card and returns it as a PNG. */
export async function createResultCardBlob(data: ResultCardData): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Canvas only draws webfonts that have finished loading.
  await Promise.all([
    document.fonts?.load(`800 300px ${DISPLAY}`),
    document.fonts?.load(`600 40px ${UI}`),
  ]).catch(() => undefined);

  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, 1080, 1350);

  // The same drifting highlighter ink as the site, frozen
  const glow = (x: number, y: number, r: number, colour: string) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, colour);
    g.addColorStop(1, "rgba(11, 16, 51, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1080, 1350);
  };
  glow(120, 160, 620, "rgba(254, 219, 0, 0.30)");
  glow(1000, 620, 560, "rgba(143, 179, 255, 0.30)");
  glow(380, 1250, 520, "rgba(255, 156, 198, 0.24)");

  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#ffffff";
  ctx.font = `700 44px ${UI}`;
  ctx.fillText("RepSAT", 80, 130);

  ctx.font = `600 34px ${UI}`;
  ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
  const mode = data.timingMode === "timed" ? "Timed" : "Untimed";
  ctx.fillText(`${data.moduleTitle} · ${mode}`, 80, 330);

  // The score, with its yellow highlighter stroke underneath
  const score = `${data.correctCount} / ${data.totalQuestions}`;
  ctx.font = `800 300px ${DISPLAY}`;
  const scoreWidth = Math.min(ctx.measureText(score).width, 920);
  ctx.fillStyle = SIGNAL;
  ctx.fillRect(70, 610, scoreWidth + 20, 46);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(score, 80, 640, 920);

  ctx.font = `800 120px ${DISPLAY}`;
  ctx.fillStyle = SIGNAL;
  ctx.fillText(`${data.accuracyPercent}%`, 80, 800);

  ctx.font = `600 40px ${UI}`;
  ctx.fillStyle = "#ffffff";
  ctx.fillText(formatDurationReadable(data.elapsedSeconds), 80, 890);

  if (data.isNewBest) {
    ctx.font = `800 52px ${DISPLAY}`;
    const label = "NEW PERSONAL BEST";
    const w = ctx.measureText(label).width;
    ctx.fillStyle = SIGNAL;
    ctx.fillRect(80, 950, w + 48, 84);
    ctx.fillStyle = INK;
    ctx.fillText(label, 104, 1010);
  }

  ctx.font = `500 30px ${UI}`;
  ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
  ctx.fillText("Raw practice accuracy · not an official SAT score", 80, 1210);
  ctx.fillText("Free digital SAT practice · no account", 80, 1260);

  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

/**
 * Opens the phone's share sheet with the card, or downloads it where sharing
 * files isn't supported. Returns false if the card couldn't be made.
 */
export async function shareResultCard(data: ResultCardData): Promise<boolean> {
  const blob = await createResultCardBlob(data);
  if (!blob) return false;

  const file = new File([blob], "repsat-result.png", { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: "My RepSAT practice run" });
    } catch {
      // Closing the share sheet rejects with AbortError: nothing to do.
    }
    return true;
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
