import { useEffect, useState, type ComponentType } from "react";
import { SLIDE_WIDTH, SLIDE_HEIGHT } from "../constants";

/** /render-src/:id — POSTされた任意のTSXソース (.one-slide-render/<id>.tsx) を描画する */
export default function RenderSourcePage({ id }: { id: string }) {
  const [Component, setComponent] = useState<ComponentType | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const moduleUrl = `/.one-slide-render/${id}.tsx`;
    (async () => {
      // Viteが変換エラーを返す場合はimportのエラーメッセージに詳細が出ないため、先にfetchして本文を取得する
      const res = await fetch(moduleUrl);
      if (!res.ok) throw new Error(await res.text());
      const mod = await import(/* @vite-ignore */ moduleUrl);
      if (typeof mod.default !== "function") throw new Error("default export がありません");
      setComponent(() => mod.default);
    })().catch((e) => setError(String(e)));
  }, [id]);

  if (error) return <div id="slide-error" style={{ color: "red", padding: 32 }}>{error}</div>;
  if (!Component) return null;
  return (
    <div id="slide-canvas" style={{ width: SLIDE_WIDTH, height: SLIDE_HEIGHT }}>
      <Component />
    </div>
  );
}
