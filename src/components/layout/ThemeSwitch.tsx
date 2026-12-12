import { useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import {
  loadThemePreference,
  saveThemePreference,
  type ThemePreference,
} from "../../theme";

const OPTIONS: Array<{ value: ThemePreference; label: string; Icon: typeof Sun }> = [
  { value: "auto", label: "Match device theme", Icon: Monitor },
  { value: "light", label: "Light theme", Icon: Sun },
  { value: "dark", label: "Dark theme", Icon: Moon },
];

export function ThemeSwitch() {
  const [preference, setPreference] = useState(loadThemePreference);

  return (
    <div role="group" aria-label="Colour theme" className="h-theme">
      {OPTIONS.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          aria-label={label}
          title={label}
          aria-pressed={preference === value}
          className="h-theme-btn"
          onClick={() => {
            saveThemePreference(value);
            setPreference(value);
          }}
        >
          <Icon size={16} strokeWidth={2} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
