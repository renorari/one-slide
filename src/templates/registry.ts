import type { ComponentType } from "react";
import ComparisonCards, { type ComparisonColumn } from "./ComparisonCards";

/** レンダリングAPIで使えるテンプレートの一覧 */
export const templates = {
  "comparison-cards": ComparisonCards as ComponentType<any>,
} as const;

export type TemplateName = keyof typeof templates;

export type { ComparisonColumn };
