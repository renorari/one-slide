# one-slide (public-render-api)

任意の TSX (Reactコンポーネント) を受け取り、1920x1080 の PNG にレンダリングして返す公開向けAPIサーバーです。

> このブランチ (`public-render-api`) は、ローカル開発版 (`main`) とは別に、**外部公開を前提とした設計**で0から作られたものです。

## 使い方

```bash
npm install
npx playwright install chromium
npm start   # :8080 で起動 (PORT で変更可)
```

### API

#### `POST /api/render`

```bash
curl -X POST http://localhost:8080/api/render \
  -H "content-type: application/json" \
  -d '{"source": "export default function Slide() { return <div style={{width:1920,height:1080,background:\"#111\",color:\"#fff\",display:\"flex\",alignItems:\"center\",justifyContent:\"center\"}}><h1 style={{fontSize:96}}>Hello</h1></div> }"}' \
  -o slide.png
```

- リクエスト: `{ "source": "<default export する React コンポーネントのTSXソース>" }`
- レスポンス: `image/png` (1920x1080)
- エラー: `400` + JSON `{ "error": "..." }` (構文エラーは行番号付き)

#### `GET /healthz`

ヘルスチェック。`{"ok":true}` を返す。

## セキュリティモデル

認証なしで外部公開できるよう、以下の対策を入れています。

- **ブラウザ内ネットワーク完全遮断** — 描画ページのドキュメントはメモリから供給し、それ以外のリクエスト（外部通信・`localhost` へのSSRF・外部フォント/画像）はすべて abort します
- **サーバーサイドではコードを実行しない** — ユーザーのソースは esbuild でブラウザ用JSに変換されるだけで、Node プロセス内では実行されません
- **import 制限** — ユーザーコードから import できるのは `react` / `react-dom` のみ (相対パス・他パッケージは拒否)
- **リクエストごとの隔離** — レンダリングごとに新しい BrowserContext を作成し、終了時に破棄します
- **レート制限** — IP あたり 30 リクエスト/分 (スライディングウィンドウ)
- **同時実行制限** — 同時レンダリングは 2 まで。超過分は `429`
- **タイムアウト** — レンダリングは 15 秒で打ち切り (無限ループ等の対策)
- **ボディサイズ制限** — 256KB まで

### 環境変数

| 変数 | デフォルト | 内容 |
|---|---|---|
| `PORT` | `8080` | 待受ポート |
| `ONE_SLIDE_RATE_LIMIT` | `30` | IPあたりのリクエスト数/分 |
| `ONE_SLIDE_MAX_CONCURRENT` | `2` | 同時レンダリング数 |

### 残るリスク (運用上の注意)

- レンダリングはCPUをそれなりに使います。レート制限を緩める場合はリソース監視を推奨
- React のバグや Chromium 自体の脆弱性が残る可能性はあります。コンテナ等でプロセスを隔離して運用してください

## Docker

```bash
docker build -t one-slide .
docker run -p 8080:8080 one-slide
```

## License

MIT
