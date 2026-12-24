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

// Offline support and install: the worker is generated at build time, so it only exists in production.
// It saves every question, so it waits until the first page has the ones it shows
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  const register = () => void navigator.serviceWorker.register("/sw.js");
  const start = () => (document.readyState === "complete" ? register() : window.addEventListener("load", register, { once: true }));
  if (router.state.initialized) start();
  else {
    const stop = router.subscribe(({ initialized }) => {
      if (!initialized) return;
      stop();
      start();
    });
  }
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
// The built homepage arrives already drawn (prerender.tsx): take it over instead of drawing it again
if (container.hasChildNodes()) hydrateRoot(container, app);
else createRoot(container).render(app);
