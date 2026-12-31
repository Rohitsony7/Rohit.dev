import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/instrument-sans/wdth.css";
import "./styles.css";
import App from "./App";

// Preview a colour direction with ?look=signal, ?look=midnight or ?look=kiln.
const look = new URLSearchParams(location.search).get("look");
if (look === "signal" || look === "midnight" || look === "kiln") document.documentElement.dataset.look = look;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
