import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import "./styles/global.css";
import "./styles/liquid-glass.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <div aria-hidden="true" className="lg-grain-overlay" />
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
