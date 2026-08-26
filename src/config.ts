export const PORT = Number(process.env.PORT ?? 8080);

export const SLIDE_WIDTH = 1920;
export const SLIDE_HEIGHT = 1080;

/** リクエストボディの上限 (byte) */
export const MAX_BODY_BYTES = 256 * 1024;
/** IPあたりのレート制限 (リクエスト/分) */
export const RATE_LIMIT_PER_MINUTE = Number(process.env.ONE_SLIDE_RATE_LIMIT ?? 30);
/** 同時レンダリング数の上限 (超過分は 429) */
export const MAX_CONCURRENT_RENDERS = Number(process.env.ONE_SLIDE_MAX_CONCURRENT ?? 2);
/** レンダリングのタイムアウト (ms) */
export const RENDER_TIMEOUT_MS = 15_000;
