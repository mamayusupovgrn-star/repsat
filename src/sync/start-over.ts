/**
 * Opens this tab afresh, after another one removed the progress it shows. The page here may still save what it
 * holds as it closes, so that is undone: none of it may reach the next student.
 */
export function startOver(reload = () => window.location.reload()): void {
  const ours = (storage: Storage) => Object.keys(storage).filter((key) => key.startsWith("repsat:v1:"));
  const kept = ours(localStorage).map((key) => [key, localStorage.getItem(key) ?? ""] as const);
  const undo = () => {
    for (const key of ours(sessionStorage)) sessionStorage.removeItem(key);
    for (const key of ours(localStorage)) if (!kept.some(([name]) => name === key)) localStorage.removeItem(key);
    for (const [key, value] of kept) if (localStorage.getItem(key) !== value) localStorage.setItem(key, value);
  };
  undo();
  // A closing page gets both. Added last, and on the window, these run after the page's own.
  window.addEventListener("pagehide", undo);
  window.addEventListener("visibilitychange", undo);
  reload();
}
