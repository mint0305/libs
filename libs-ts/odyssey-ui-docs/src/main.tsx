import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@libs/odyssey-ui/styles.css";
import { App } from "./App";
import "./styles.css";
import "./theme-options.generated.css";

const root = document.getElementById("root");
if (!root) throw new Error("Missing #root");
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
