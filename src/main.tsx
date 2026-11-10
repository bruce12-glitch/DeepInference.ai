import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Ensure window.fetch has a safe setter in case browser extensions intercept fetch
try {
  let currentFetch =
    typeof window.fetch === "function" ? window.fetch.bind(window) : undefined;
  const desc = Object.getOwnPropertyDescriptor(window, "fetch");
  if (desc && !desc.set && desc.configurable !== false) {
    Object.defineProperty(window, "fetch", {
      configurable: true,
      enumerable: true,
      get() {
        return currentFetch;
      },
      set(fn) {
        if (typeof fn === "function") {
          currentFetch = fn;
        }
      },
    });
  }
} catch {
  // Ignore descriptor errors in restricted environments
}

createRoot(document.getElementById("root")!).render(<App />);
