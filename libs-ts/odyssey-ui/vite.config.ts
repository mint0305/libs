import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  build: {
    copyPublicDir: false,
    lib: {
      entry: { index: "src/index.ts", "theme-tools": "src/theme-tools.ts" },
      formats: ["es"],
      fileName: (_format, entryName) => `${entryName}.js`,
      cssFileName: "odyssey",
    },
    rollupOptions: { external: (id) => id === "react" || id === "react-dom" || id === "react/jsx-runtime" || id.startsWith("@base-ui/react") },
  },
});
