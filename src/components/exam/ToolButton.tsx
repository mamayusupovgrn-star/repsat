import type { LucideIcon } from "lucide-react";

export interface ToolButtonProps {
  icon: LucideIcon;
  /** The word under the icon. Phones hide it, so the button always carries its name as well */
  word: string;
  name?: string;
  pressed?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

/** A tool in the bar above a question: an icon with its word below */
export function ToolButton({ icon: Icon, word, name = word, pressed, disabled, onClick }: ToolButtonProps) {
  return (
    <button type="button" className="a-test-tool" aria-label={name} title={name} aria-pressed={pressed} disabled={disabled} onClick={onClick}>
      <Icon size={20} strokeWidth={1.9} aria-hidden="true" />
      <span>{word}</span>
    </button>
  );
}
