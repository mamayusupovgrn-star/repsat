import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { CALCULATOR_NAME } from "../../config/desmos";

export interface DirectionsPanelProps {
  runType: "intro" | "rw" | "math";
  isOpen: boolean;
  onClose: () => void;
  panelId: string;
  totalQuestions: number;
  durationSeconds: number | null;
}

/** mm:ss for the module's time limit */
const clock = (seconds: number | null) => `${Math.floor((seconds ?? 0) / 60)}:${String((seconds ?? 0) % 60).padStart(2, "0")}`;

// The counts follow the test being taken, so a short or built test reads right too
const directionsCopy = (
  questions: number,
  seconds: number | null,
): Record<"intro" | "rw" | "math", { heading: string; paragraphs: string[] }> => ({
  intro: {
    heading: "Intro Tour Directions",
    paragraphs: [
      "This 4-question untimed orientation lets you practice the digital testing interface at your own pace. It includes 2 Reading & Writing multiple-choice items, 1 Math multiple-choice item, and 1 Math student-produced response (grid-in) item.",
      "Explore the navigation bar, directions toggle, passage highlighting, Cross-Out Mode, and Math toolbar as you go. Your responses in the intro tour are unscored.",
    ],
  },
  rw: {
    heading: "Reading & Writing Module Directions",
    paragraphs: [
      `This module contains ${questions} original Reading & Writing questions. Each question presents a short passage (or passage pair) paired with one question and four answer choices (A–D).`,
      `Read each passage carefully and choose the single best answer. In Timed Mode, you have ${clock(seconds)} for the module; you may hide the timer until 05:00 remains, when it reappears automatically. Use Check Your Work before submitting.`,
    ],
  },
  math: {
    heading: "Math Module Directions",
    paragraphs: [
      `This module contains ${questions} original Math questions, including multiple-choice items (A–D) and student-produced response (grid-in) questions. You may use the built-in ${CALCULATOR_NAME} and Reference Sheet from the top toolbar throughout the module.`,
      `Unless stated otherwise, all variables represent real numbers, figures are drawn to scale unless noted, and lines shown as straight are straight. In Timed Mode, you have ${clock(seconds)} for the module; use Check Your Work before final submission.`,
    ],
  },
});

export function DirectionsPanel({
  runType,
  isOpen,
  onClose,
  panelId,
  totalQuestions,
  durationSeconds,
}: DirectionsPanelProps) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) {
        e.preventDefault();
        onCloseRef.current();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const content = directionsCopy(totalQuestions, durationSeconds)[runType];

  return (
    <section
      id={panelId}
      aria-label="Module directions"
      className="w-full border-b border-[var(--line)] bg-[var(--surface)] ui-enter-modal px-4 py-4 md:px-6"
    >
      <div className="mx-auto flex w-full max-w-[800px] flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[16px] font-bold leading-[1.3] text-[var(--ink)]">
            {content.heading}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 ui-btn-secondary px-3.5 py-2 text-[14px] font-medium md:min-h-[40px]"
          >
            <X size={18} strokeWidth={2} aria-hidden="true" />
            <span>Close directions</span>
          </button>
        </div>

        <div className="space-y-2 text-[15px] font-normal leading-[1.6] text-[var(--ink)]">
          {content.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
