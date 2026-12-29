import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import "./styles/global.css";
import { routes } from "./routes";
import { startTheme } from "./theme";
import { startInstallListener } from "./install";

startTheme();
startInstallListener();

// Data router: it runs navigations inside startTransition, which is what <ViewTransition> animates
const router = createBrowserRouter(routes);

/** Runs once the page's code and questions are here */
function whenReady(go: () => void) {
  if (router.state.initialized) return go();
  const stop = router.subscribe(({ initialized }) => {
    if (!initialized) return;
    stop();
    go();
  });
}

// Offline support and install: the worker is generated at build time, so it only exists in production.
// It saves every question, so it waits until the first page has the ones it shows
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  const register = () => void navigator.serviceWorker.register("/sw.js");
  whenReady(() => (document.readyState === "complete" ? register() : window.addEventListener("load", register, { once: true })));
}

// Fetch the app in the background once the homepage is up, so "Open the app" doesn't wait on the download
if (location.pathname === "/") {
  const prefetch = () => void import("./App");
  if ("requestIdleCallback" in window) requestIdleCallback(prefetch, { timeout: 4000 });
  else setTimeout(prefetch, 2000);
}

const container = document.getElementById("root")!;
const app = (
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
// The homepage, the lessons and the word list arrive already drawn (prerender.tsx): take them over instead of drawing them again.
// Not before the code of their page is here, and not at all without it: they can still be read then
if (container.hasChildNodes()) whenReady(() => !router.state.errors && hydrateRoot(container, app));
else createRoot(container).render(app);
