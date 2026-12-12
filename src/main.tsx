import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ScrollRestoration, createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import "./styles/global.css";
import App from "./App";
import { startTheme } from "./theme";

startTheme();

// Data router: it runs navigations inside startTransition, which is what <ViewTransition> animates
const router = createBrowserRouter([
  {
    path: "*",
    // New pages open at the top; Back returns to where you were
    element: (
      <>
        <ScrollRestoration />
        <App />
      </>
    ),
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
