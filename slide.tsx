import { SLIDE_WIDTH, SLIDE_HEIGHT } from "./src/constants";

/**
 * one-slide のスライド本体。
 * 1920x1080 のキャンバスに描画される React コンポーネント。
 * MCP の set_slide_source で AI がこのファイルを書き換える。
 */
export default function Slide() {
  return (
    <div
      style={{
        width: SLIDE_WIDTH,
        height: SLIDE_HEIGHT,
        background: "linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)",
        color: "#ffffff",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Helvetica Neue', 'Hiragino Sans', sans-serif",
      }}
    >
      <h1 style={{ fontSize: 128, margin: 0, letterSpacing: 8 }}>one-slide</h1>
      <p style={{ fontSize: 48, opacity: 0.8, marginTop: 32 }}>
        AI と一緒に作る、ペライチのスライド
      </p>
    </div>
  );
}
