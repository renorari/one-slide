import ComparisonCards from "./src/templates/ComparisonCards";

export default function Slide() {
  return (
    <ComparisonCards
      columns={[
        {
          brand: "OpenAI",
          blocks: [
            {
              name: "GPT-5-nano",
              price: "100円",
              unit: "/回",
              points: [
                "早く動作し、コストが安いのが特徴",
                "最新のモデルより精度が劣るが、コストがかなり安い",
                "プロンプトを工夫することで、パフォーマンスを上げることができる",
              ],
            },
            {
              name: "GPT-5.6-luna",
              badge: "おすすめ",
              price: "300円",
              unit: "/回",
              points: [
                "早く動作し、コストがやや安いのが特徴",
                "最新のモデルで、精度がかなりよく、コストもやや安い",
                "クセがなく利用しやすい",
              ],
            },
          ],
        },
        {
          brand: "Google Gemini",
          blocks: [
            {
              name: "無料枠",
              price: "0円",
              unit: "/回",
              points: [
                "回数制限はあるが、無料で利用可能",
                "利用データがGeminiの学習に利用される",
              ],
            },
            {
              name: "有料枠",
              nameSub: "(Gemini 3.5 Flash-Lite)",
              price: "400円",
              unit: "/回",
              points: [
                "早く動作し、コストがやや安いのが特徴",
                "Google Cloudなどのエコシステムと親和性がある。",
              ],
            },
          ],
        },
        {
          brand: "Anthropic Claude",
          blocks: [
            {
              name: "Claude Haiku 4.5",
              price: "1000円",
              unit: "/回",
              points: [
                "精度がかなりよく、空気を読む能力も高い",
                "技術倫理に対して強く信念を持ち、高品質かつハイパフォーマンスなAIが提供されている",
              ],
            },
          ],
        },
      ]}
    />
  );
}
