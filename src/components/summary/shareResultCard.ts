import { SYNC_CONFIGURED } from "../../sync/config";
import { formatDurationReadable } from "./ModuleSummaryScreen";

export interface ResultCardData {
  moduleTitle: string;
  timingMode: "timed" | "untimed";
  correctCount: number;
  totalQuestions: number;
  accuracyPercent: number;
  elapsedSeconds: number;
  isNewBest: boolean;
  /** The estimated section score, for a test that can give one */
  satScore?: { section: string; score: number } | null;
}

const INK = "#15181c";
const SOFT = "#636a72";
const LIME = "#b8f23a";
const FONT = '"Archivo Variable", system-ui, sans-serif';
/** The three-line logo, as in public/icon-512.png */
const MARK = [
  "M14 100V8.5H57a26.5 26.5 0 0 1 9.5 51.2L90 100.4",
  "M26 100V20.5H57a14.5 14.5 0 0 1 0 29H46.9L76.3 100.4",
  "M38 100V32.5H57a2.5 2.5 0 0 1 0 5H38M38 58.1L62.4 100.4",
];

/** Draws a 1080×1350 (4:5, story- and feed-friendly) result card and returns it as a PNG. */
export async function createResultCardBlob(data: ResultCardData): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Canvas only draws webfonts that have finished loading.
  await Promise.all([document.fonts?.load(`600 280px ${FONT}`), document.fonts?.load(`400 36px ${FONT}`)]).catch(() => undefined);

  const write = (text: string, y: number, size: number, colour: string, weight = 400) => {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.fillStyle = colour;
    ctx.fillText(text, 90, y, 900);
  };

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.textBaseline = "alphabetic";

  ctx.save();
  ctx.translate(90, 90);
  ctx.beginPath();
  ctx.rect(0, 0, 92, 92);
  ctx.clip();
  ctx.scale(92 / 87, 92 / 87);
  ctx.translate(-10.5, -5);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  for (const line of MARK) ctx.stroke(new Path2D(line));
  ctx.restore();
  ctx.font = `600 58px ${FONT}`;
  ctx.fillStyle = INK;
  ctx.fillText("Repset", 206, 156);

  write(`${data.moduleTitle} · ${data.timingMode === "timed" ? "Timed" : "Untimed"}`, 480, 38, SOFT);
  ctx.letterSpacing = "-14px";
  write(data.satScore ? String(data.satScore.score) : `${data.correctCount} / ${data.totalQuestions}`, 760, 280, INK, 600);
  ctx.letterSpacing = "0px";

  if (data.satScore) write(`Estimated SAT ${data.satScore.section} score, out of 800`, 815, 34, SOFT);

  // Accuracy as one line across the card
  ctx.fillStyle = "#e6e8eb";
  ctx.fillRect(90, 860, 900, 12);
  ctx.fillStyle = LIME;
  ctx.fillRect(90, 860, 9 * data.accuracyPercent, 12);

  write(`${data.satScore ? `${data.correctCount} of ${data.totalQuestions}` : `${data.accuracyPercent}%`} right in ${formatDurationReadable(data.elapsedSeconds)}`, 950, 44, INK, 500);
  if (data.isNewBest) write("New personal best", 1020, 44, SOFT);

  write(data.satScore ? "An estimate from one practice module, not an official SAT score" : "Practice accuracy, not an SAT score", 1200, 30, SOFT);
  // With optional sign-in, "no account" would read as "there are none"
  write(`Free digital SAT practice · ${SYNC_CONFIGURED ? "no account needed" : "no account"}`, 1250, 30, SOFT);

  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

/**
 * Opens the phone's share sheet with the card, or downloads it where sharing
 * files isn't supported. Returns false if the card couldn't be made.
 */
export async function shareResultCard(data: ResultCardData): Promise<boolean> {
  const blob = await createResultCardBlob(data);
  if (!blob) return false;

  const file = new File([blob], "repset-result.png", { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: "My Repset practice test" });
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
