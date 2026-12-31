import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import type { Plugin } from "vite";

// GitHub Pages can't send security headers, so the production build carries
// a Content-Security-Policy meta tag. Dev is left alone so hot reload works.
const csp = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' https://api.github.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "upgrade-insecure-requests",
].join("; ");

function securityMeta(): Plugin {
  return {
    name: "security-meta",
    apply: "build",
    transformIndexHtml(html) {
      return html.replace(
        '<meta charset="UTF-8" />',
        `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />`,
      );
    },
  };
}

// Served from https://rohitsony7.github.io/Rohit.dev/ (gh-pages branch).
export default defineConfig({
  base: "/Rohit.dev/",
  plugins: [react(), securityMeta()],
  server: { port: 8080 },
  build: {
    target: "es2020",
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      input: { main: "index.html", hero: "hero.html" },
      output: {
        manualChunks: { three: ["three"], motion: ["gsap", "lenis"] },
      },
    },
  },
});
