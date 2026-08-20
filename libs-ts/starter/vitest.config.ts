import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/__test-utils__/setup.ts"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/**/*.test.*",
        "src/__test-utils__/**",
        "src/**/index.ts",
        // 薄封装组件 — 直接透传 @libs/ui，测试价值极低
        "src/ErrorPage.tsx",
        "src/ForbiddenPage.tsx",
        "src/NotFoundPage.tsx",
        // App.tsx 是 antd hooks (useMessage/useNotification/useModal) 的纯适配器层，
        // 核心逻辑已分别由 globalAntd.test.ts 和 providers.test.tsx 覆盖
        "src/App/App.tsx",
      ],
      thresholds: {
        lines: 80,
        branches: 65,
        functions: 80,
      },
    },
  },
});
