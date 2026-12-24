import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { reloadContent } from "./lib/content.js";
import "./styles.css";

// Apply content saved in the admin before the first render; if it can't be
// read, the store still opens with the bundled data.
reloadContent()
  .catch((e) => console.error("Could not load saved content", e))
  .finally(() => {
    createRoot(document.getElementById("root")).render(
      <React.StrictMode>
        <App />
      </React.StrictMode>,
    );
  });
