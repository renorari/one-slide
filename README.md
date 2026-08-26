# one-slide

AI と一緒に作る、ペライチ (1枚もの) スライドツール。Remotion のスライド版です。

スライドを **TSX (Reactコンポーネント)** として記述し、ブラウザでライブプレビューしながら編集できます。MCP サーバーとHTTP API を備えており、AI エージェントや外部サービスからスライドの生成・レンダリングが可能です。

## 特徴

- **TSX で書くスライド** — `slide.tsx` を編集するだけ。1920x1080 固定キャンバスで、プレビューはウィンドウに合わせてスケール表示
- **ライブプレビュー** — Vite の HMR で編集が即座に反映
- **MCP サーバー** — AI クライアント (Kimi Code, Claude Code, etc.) からスライドの読み書き・スクリーンショット撮影・動的レンダリングができる
- **レンダリング API** — 任意の TSX ソースを POST すると PNG が返るHTTP API。`slide.tsx` を汚さずに動的生成できる
- **静的公開** — `npm run build` で静的サイトを出力。GitHub Pages への自動デプロイワークフロー付き

## 必要環境

- Node.js 20+
- Playwright の Chromium (`npx playwright install chromium`)

## クイックスタート

```bash
npm install
npx playwright install chromium
npm run dev   # http://localhost:5180 でプレビュー
```

`slide.tsx` を編集するとプレビューに即反映されます。

## MCP サーバー (AI から操作)

AI クライアントの設定に以下を登録してください:

```json
{
  "mcpServers": {
    "one-slide": {
      "command": "npx",
      "args": ["tsx", "src/cli.ts", "mcp"],
      "cwd": "/path/to/one-slide"
    }
  }
}
```

利用できるツール:

| ツール | 内容 |
|---|---|
| `get_slide_info` | キャンバスサイズ・プレビューURLを返す |
| `get_slide_source` | `slide.tsx` のソースを返す |
| `set_slide_source` | `slide.tsx` を丸ごと書き換え (HMRで即反映) |
| `capture_screenshot` | 現在のスライドを PNG で撮影して返す |
| `render_source` | 任意のTSXソースを PNG にレンダリング (slide.tsx は変更しない) |
| `render_template` | テンプレート + JSON データから PNG を生成 |

## レンダリング API

`npm run dev` で起動中のサーバー (デフォルト `http://localhost:5180`) に対して:

### 任意の TSX ソースをレンダリング

```bash
curl -X POST http://localhost:5180/api/render \
  -H "content-type: application/json" \
  -d '{"source": "export default function Slide() { return <div style={{width:1920,height:1080,background:\"#111\",color:\"#fff\",display:\"flex\",alignItems:\"center\",justifyContent:\"center\"}}><h1 style={{fontSize:96}}>Hello</h1></div> }"}' \
  -o slide.png
```

### テンプレート + データでレンダリング

```bash
curl -X POST http://localhost:5180/api/render \
  -H "content-type: application/json" \
  -d '{"template": "comparison-cards", "data": {"columns": [...]}}' \
  -o comparison.png
```

どちらも 1920x1080 の PNG が返ります。エラー時は `400` と JSON でエラーメッセージが返ります。

## テンプレート

再利用可能なテンプレートコンポーネントが `src/templates/` にあります。

- `comparison-cards` — カード型の比較表 (使用例は `slide.tsx` を参照)

## 静的ビルドと公開

```bash
npm run build    # dist/ に静的サイトを出力
npx vite preview # ビルド結果をローカルで確認
```

`main` ブランチへの push で GitHub Actions が自動的に GitHub Pages へデプロイします (`.github/workflows/deploy.yml`)。

## プロジェクト構成

```
├── slide.tsx              # スライド本体 (これを編集する)
├── index.html             # Vite エントリ
├── src/
│   ├── cli.ts             # dev / mcp コマンド
│   ├── server.ts          # Vite dev server 起動
│   ├── api.ts             # レンダリングAPI (POST /api/render)
│   ├── mcp.ts             # MCP サーバー
│   ├── screenshot.ts      # Playwright による撮影
│   ├── constants.ts       # キャンバスサイズ (1920x1080)
│   ├── templates/         # 再利用テンプレート
│   └── preview/           # プレビューアプリ
└── scripts/
    ├── shoot.ts           # CLI からPNG撮影: npx tsx scripts/shoot.ts out.png
    └── smoke-mcp.ts       # MCP 疎通テスト
```

## License

MIT
