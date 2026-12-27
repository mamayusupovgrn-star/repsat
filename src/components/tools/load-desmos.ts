/** The few parts of Desmos's calculator this site uses (desmos.com/api) */
export interface DesmosCalculator {
  getState(): unknown;
  setState(state: unknown): void;
  observeEvent(name: "change", callback: () => void): void;
  /** True while the student types in a line */
  isAnyExpressionSelected: boolean;
  observe(name: "isAnyExpressionSelected", callback: () => void): void;
  updateSettings(settings: Record<string, unknown>): void;
  /** Puts the cursor in the first line */
  focusFirstExpression(): void;
  destroy(): void;
}

export interface DesmosApi {
  GraphingCalculator(element: HTMLElement, options?: Record<string, unknown>): DesmosCalculator;
}

declare global {
  interface Window {
    Desmos?: DesmosApi;
  }
}

/** A request that hangs would leave the student with no calculator at all, so it is given up on */
const WAIT_MS = 10_000;

let loading: Promise<DesmosApi> | null = null;

/**
 * Fetches Desmos's script once, the first time a calculator is opened.
 * Rejects when Desmos can't be reached, and a later call tries afresh.
 */
export function loadDesmos(key: string): Promise<DesmosApi> {
  if (window.Desmos) return Promise.resolve(window.Desmos);

  loading ??= new Promise<DesmosApi>((resolve, reject) => {
    const script = document.createElement("script");
    const finish = (api: DesmosApi | undefined) => {
      window.clearTimeout(timer);
      loading = null;
      if (api) return resolve(api);
      script.remove();
      reject(new Error("Desmos did not load"));
    };
    const timer = window.setTimeout(() => finish(undefined), WAIT_MS);

    script.src = `https://www.desmos.com/api/v1.11/calculator.js?apiKey=${encodeURIComponent(key)}`;
    script.async = true;
    script.onload = () => finish(window.Desmos);
    script.onerror = () => finish(undefined);
    document.head.append(script);
  });
  return loading;
}
