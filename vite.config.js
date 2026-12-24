import { defineConfig } from "vite";

// Relative asset paths, so the built site works from any folder
// (e.g. GitHub Pages serves it from /ww/). Pages use # links, so no server routing is needed.
export default defineConfig({
  base: "./",
});
