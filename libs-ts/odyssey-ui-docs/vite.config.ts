import react from "@vitejs/plugin-react";
import { createDocsPlugin } from "@libs/docs/plugin";
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import docsConfig from "./docs.config.ts";

const docsRoot = fileURLToPath(new URL("./docs", import.meta.url));

export default defineConfig({
  plugins: [...createDocsPlugin({ config: docsConfig, docsRoot }), react()],
  resolve: { dedupe: ["react", "react-dom"] },
  optimizeDeps: { exclude: ["@libs/docs"] },
  server: { port: 4174, strictPort: true },
});
