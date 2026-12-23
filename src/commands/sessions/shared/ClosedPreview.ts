import type { PrPreview } from "./SessionInfoBase";

export type ClosedPreview = Pick<
	PrPreview,
	"title" | "kind" | "prNumber" | "itemType" | "newSession"
>;
