import { Contrast } from "lucide-react";
import { toggleTheme } from "../../theme";

/** Light or dark in one press. The label stays the same because the prerendered homepage can't know which is on. */
export function ThemeSwitch() {
  return (
    <button type="button" className="a-icon-btn" aria-label="Switch between light and dark" title="Light or dark" onClick={toggleTheme}>
      <Contrast size={19} strokeWidth={1.8} aria-hidden="true" />
    </button>
  );
}
