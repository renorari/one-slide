import { build } from "esbuild";

/**
 * ユーザーのスライドを描画するエントリコード。
 * 描画完了・失敗を window.__done / window.__error で通知する。
 */
const WRAPPER = `
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import Slide from "user-slide";

window.addEventListener("error", (e) => {
  window.__error = String(e.error ?? e.message);
  window.__done = true;
});

try {
  const container = document.getElementById("slide-canvas");
  if (!container) throw new Error("#slide-canvas not found");
  createRoot(container).render(createElement(Slide));
  requestAnimationFrame(() => requestAnimationFrame(() => { window.__done = true; }));
} catch (e) {
  window.__error = String(e);
  window.__done = true;
}
`;

const ALLOWED_IMPORTS = new Set([
  "react",
  "react/jsx-runtime",
  "react/jsx-dev-runtime",
  "react-dom",
  "react-dom/client",
]);

/**
 * ユーザーのTSXソースを React とともに1つのJSバンドルへコンパイルする。
 * 実行は行わず、react / react-dom 以外のimportは拒否する。
 */
export async function bundleSlide(source: string): Promise<string> {
  try {
    const result = await build({
      stdin: { contents: WRAPPER, loader: "ts", resolveDir: process.cwd() },
      bundle: true,
      write: false,
      format: "iife",
      jsx: "automatic",
      platform: "browser",
      minify: true,
      logLevel: "silent",
      plugins: [
        {
          name: "one-slide-user-module",
          setup(b) {
            b.onResolve({ filter: /^user-slide$/ }, () => ({ path: "user-slide", namespace: "user" }));
            b.onLoad({ filter: /.*/, namespace: "user" }, () => ({
              contents: source,
              loader: "tsx",
              resolveDir: process.cwd(),
            }));
          },
        },
        {
          name: "one-slide-restrict-imports",
          setup(b) {
            b.onResolve({ filter: /.*/ }, (args) => {
              // react等のパッケージ内部の相対importは許可する
              if (args.importer.includes("node_modules")) return null;
              if (args.kind === "entry-point") return null;
              if (ALLOWED_IMPORTS.has(args.path)) return null;
              return {
                errors: [{ text: `許可されていないimportです: "${args.path}" (react / react-dom のみ使用可能)` }],
              };
            });
          },
        },
      ],
    });
    return result.outputFiles[0].text;
  } catch (e) {
    // esbuildのエラーを読みやすい1行メッセージに整形する
    const errors = (e as { errors?: { text: string; location?: { line: number; column: number } | null }[] }).errors;
    if (errors?.length) {
      const detail = errors
        .map((err) => (err.location ? `${err.location.line}行目: ${err.text}` : err.text))
        .join("; ");
      throw new Error(detail);
    }
    throw e;
  }
}
