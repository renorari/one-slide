import { SLIDE_WIDTH, SLIDE_HEIGHT } from "./src/constants";

const services = [
  {
    name: "さくらのVPS",
    price: "¥643",
    unit: "/月〜",
    spec: "512MB / 1vCPU",
    region: "国内3拠点",
    regionSub: "石狩・東京・大阪",
    feature: "老舗の実績・14日間無料お試し",
    accent: "#e8543f",
  },
  {
    name: "ConoHa VPS",
    price: "¥751",
    unit: "/月〜",
    spec: "512MB / 1vCPU",
    region: "国内",
    regionSub: "東京・大阪ほか",
    feature: "SLA 99.99%・時間課金対応",
    accent: "#33b5e5",
  },
  {
    name: "XServer VPS",
    price: "¥3,830",
    unit: "/月〜",
    spec: "4GB / 3vCPU",
    region: "国内",
    regionSub: "東京",
    feature: "NVMe採用でディスク高速",
    accent: "#f5a623",
  },
  {
    name: "Vultr",
    price: "$2.50",
    unit: "/月〜",
    spec: "512MB / 1vCPU",
    region: "世界32拠点",
    regionSub: "東京リージョンあり",
    feature: "時間課金・$5で1GB運用も",
    accent: "#3d7ef7",
  },
  {
    name: "AWS Lightsail",
    price: "$3.50",
    unit: "/月〜",
    spec: "512MB / 2vCPU",
    region: "世界17拠点",
    regionSub: "東京リージョンあり",
    feature: "AWSエコシステムと連携",
    accent: "#f78f3d",
  },
];

export default function Slide() {
  return (
    <div
      style={{
        width: SLIDE_WIDTH,
        height: SLIDE_HEIGHT,
        background: "linear-gradient(160deg, #0b1220 0%, #131c31 60%, #1a2440 100%)",
        color: "#ffffff",
        fontFamily: "'Helvetica Neue', 'Hiragino Sans', 'Yu Gothic', sans-serif",
        padding: "64px 96px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* ヘッダー */}
      <div style={{ display: "flex", alignItems: "baseline", gap: 24 }}>
        <h1 style={{ fontSize: 72, margin: 0, letterSpacing: 4 }}>
          VPS サービス比較
        </h1>
        <span style={{ fontSize: 36, color: "#7f8ba3" }}>2026</span>
      </div>
      <p style={{ fontSize: 30, color: "#9aa7c0", margin: "16px 0 48px" }}>
        主要5サービスの最安プランを比較
      </p>

      {/* テーブルヘッダー */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.4fr 1.1fr 1.2fr 1.2fr 1.8fr",
          padding: "0 32px 20px",
          fontSize: 24,
          color: "#7f8ba3",
          letterSpacing: 2,
          borderBottom: "2px solid #2a3550",
        }}
      >
        <span>サービス</span>
        <span>最安月額</span>
        <span>スペック</span>
        <span>リージョン</span>
        <span>特徴</span>
      </div>

      {/* テーブル本体 */}
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        {services.map((s) => (
          <div
            key={s.name}
            style={{
              display: "grid",
              gridTemplateColumns: "1.4fr 1.1fr 1.2fr 1.2fr 1.8fr",
              alignItems: "center",
              padding: "0 32px",
              flex: 1,
              borderBottom: "1px solid #232d47",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <div
                style={{
                  width: 10,
                  height: 56,
                  borderRadius: 5,
                  background: s.accent,
                }}
              />
              <span style={{ fontSize: 40, fontWeight: 700 }}>{s.name}</span>
            </div>
            <div>
              <span style={{ fontSize: 52, fontWeight: 800, color: s.accent }}>
                {s.price}
              </span>
              <span style={{ fontSize: 26, color: "#9aa7c0" }}>{s.unit}</span>
            </div>
            <span style={{ fontSize: 30, color: "#cdd6e8" }}>{s.spec}</span>
            <div>
              <div style={{ fontSize: 30, color: "#cdd6e8" }}>{s.region}</div>
              <div style={{ fontSize: 22, color: "#7f8ba3" }}>{s.regionSub}</div>
            </div>
            <span style={{ fontSize: 28, color: "#cdd6e8" }}>{s.feature}</span>
          </div>
        ))}
      </div>

      {/* フッター */}
      <p style={{ fontSize: 22, color: "#5c6a86", margin: "32px 0 0" }}>
        ※ 価格は2026年8月時点の参考値（国内サービスは税込）。Vultr / Lightsail の最安は IPv6-only プラン。
      </p>
    </div>
  );
}
