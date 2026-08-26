import type { ReactNode } from "react";
import { SLIDE_WIDTH, SLIDE_HEIGHT } from "../constants";

export interface PlanBlock {
  /** プラン名 (例: "GPT-5-nano", "無料枠") */
  name: string;
  /** プラン名の横に小さく出す補足 (例: "(Gemini 3.5 Flash-Lite)") */
  nameSub?: string;
  /** バッジ (例: "おすすめ") */
  badge?: string;
  /** 価格の数字部分 (例: "100円", "$5") */
  price: string;
  /** 価格の単位 (例: "/回", "/月") */
  unit?: string;
  /** 説明文の段落リスト */
  points: ReactNode[];
}

export interface ComparisonColumn {
  /** ブランド名 (例: "OpenAI") */
  brand: string;
  blocks: PlanBlock[];
}

/**
 * カード型の比較表テンプレート。
 * 白背景に角丸カードを横並びで配置し、ブランド・プラン・価格・説明を並べる。
 *
 * ```tsx
 * <ComparisonCards
 *   columns={[
 *     { brand: "OpenAI", blocks: [{ name: "GPT-5-nano", price: "100円", unit: "/回", points: ["早い", "安い"] }] },
 *   ]}
 * />
 * ```
 */
export default function ComparisonCards({ columns }: { columns: ComparisonColumn[] }) {
  return (
    <div
      style={{
        width: SLIDE_WIDTH,
        height: SLIDE_HEIGHT,
        background: "#ffffff",
        color: "#1a1a1a",
        fontFamily: "'Helvetica Neue', 'Hiragino Sans', 'Yu Gothic', sans-serif",
        padding: "56px 80px",
        boxSizing: "border-box",
        display: "flex",
        gap: 40,
      }}
    >
      {columns.map((col) => (
        <div
          key={col.brand}
          style={{
            flex: 1,
            border: "2px solid #e3e6ec",
            borderRadius: 36,
            padding: "44px 40px",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <h2 style={{ fontSize: 46, fontWeight: 800, margin: 0, letterSpacing: 1 }}>
            {col.brand}
          </h2>
          {col.blocks.map((block, i) => (
            <div key={block.name} style={{ display: "flex", flexDirection: "column" }}>
              {i > 0 && (
                <hr
                  style={{
                    border: "none",
                    borderTop: "1px solid #e3e6ec",
                    margin: "36px 0",
                  }}
                />
              )}
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: i === 0 ? 32 : 0 }}>
                <span style={{ fontSize: 32, fontWeight: 700 }}>{block.name}</span>
                {block.nameSub && (
                  <span style={{ fontSize: 20, fontWeight: 700, color: "#555" }}>
                    {block.nameSub}
                  </span>
                )}
                {block.badge && (
                  <span
                    style={{
                      fontSize: 18,
                      background: "#e3f0ff",
                      color: "#3a7bd5",
                      borderRadius: 999,
                      padding: "5px 16px",
                      marginLeft: "auto",
                    }}
                  >
                    {block.badge}
                  </span>
                )}
              </div>
              <div style={{ marginTop: 22 }}>
                <span style={{ fontSize: 40, fontWeight: 800, color: "#ff3b1f" }}>
                  {block.price}
                </span>
                {block.unit && (
                  <span style={{ fontSize: 24, fontWeight: 700, color: "#ff3b1f" }}>
                    {block.unit}
                  </span>
                )}
              </div>
              <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 20 }}>
                {block.points.map((point, j) => (
                  <p key={j} style={{ fontSize: 23, lineHeight: 1.55, margin: 0 }}>
                    {point}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
