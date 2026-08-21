import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  build: {
    copyPublicDir: false,
    lib: { entry: "src/index.ts", formats: ["es"], fileName: "index", cssFileName: "odyssey" },
    rollupOptions: { external: (id) => id === "react" || id === "react-dom" || id === "react/jsx-runtime" || id.startsWith("@base-ui/react") },
  },
});
