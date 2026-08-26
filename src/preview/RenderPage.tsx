import { useEffect, useState } from "react";
import { SLIDE_WIDTH, SLIDE_HEIGHT } from "../constants";
import { templates, type TemplateName } from "../templates/registry";

interface RenderPayload {
  template: TemplateName;
  data: Record<string, unknown>;
}

/** /render/:id — APIから渡されたデータでテンプレートを描画する (1920x1080 固定) */
export default function RenderPage({ id }: { id: string }) {
  const [payload, setPayload] = useState<RenderPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/render-data?id=${encodeURIComponent(id)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error(`render data not found: ${id}`);
        setPayload(await res.json());
      })
      .catch((e) => setError(String(e)));
  }, [id]);

  if (error) return <div style={{ color: "red", padding: 32 }}>{error}</div>;
  if (!payload) return null;

  const Template = templates[payload.template];
  if (!Template) {
    return <div style={{ color: "red", padding: 32 }}>unknown template: {payload.template}</div>;
  }
  return (
    <div id="slide-canvas" style={{ width: SLIDE_WIDTH, height: SLIDE_HEIGHT }}>
      <Template {...payload.data} />
    </div>
  );
}
