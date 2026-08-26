import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// 静的公開用のビルド設定 (npm run build)
// dev サーバーは src/server.ts が独自に起動するため、この設定は使われない
export default defineConfig({
  plugins: [react()],
  // サブパス (GitHub Pages のプロジェクトサイト等) でも動くよう相対パスにする
  base: "./",
});
