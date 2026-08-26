import { SLIDE_WIDTH, SLIDE_HEIGHT } from "./config";

/**
 * バンドル済みJSを埋め込んだHTMLシェルを組み立てる。
 * バンドルはユーザー入力由来なので `</script>` をエスケープする。
 */
export function buildShell(bundledJs: string): string {
  const safeJs = bundledJs.replace(/<\//g, "<\\/");
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>* { margin: 0; padding: 0; box-sizing: border-box; }</style>
</head>
<body>
<div id="slide-canvas" style="width:${SLIDE_WIDTH}px;height:${SLIDE_HEIGHT}px;overflow:hidden"></div>
<script>${safeJs}</script>
</body>
</html>`;
}
