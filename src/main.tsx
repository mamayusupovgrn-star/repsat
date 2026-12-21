import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Outlet, ScrollRestoration, createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import "./styles/global.css";
import { HomePage } from "./pages/HomePage";
import { startTheme } from "./theme";

startTheme();

// Data router: it runs navigations inside startTransition, which is what <ViewTransition> animates
const router = createBrowserRouter([
  {
    // New pages open at the top; Back returns to where you were
    element: (
      <>
        <ScrollRestoration />
        <Outlet />
      </>
    ),
    HydrateFallback: () => null,
    children: [
      // The homepage ships on its own; the app, with every question, loads only once someone opens it
      { path: "/", element: <HomePage /> },
      { path: "*", lazy: async () => ({ Component: (await import("./App")).default }) },
    ],
  },
]);

// Fetch the app in the background once the homepage is up, so "Open the app" doesn't wait on the download
if (location.pathname === "/") {
  const prefetch = () => void import("./App");
  if ("requestIdleCallback" in window) requestIdleCallback(prefetch, { timeout: 4000 });
  else setTimeout(prefetch, 2000);
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
