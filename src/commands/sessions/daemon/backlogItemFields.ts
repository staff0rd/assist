import type { PrPreview, PreviewKind } from "../shared/SessionInfoBase";

export function backlogItemFields(
	d: Record<string, unknown>,
	kind: PreviewKind,
): Pick<PrPreview, "itemType" | "canStart" | "startOrigin"> {
	if (kind !== "backlog-item")
		return { itemType: undefined, canStart: undefined, startOrigin: undefined };
	return {
		itemType: d.itemType === "bug" ? "bug" : "story",
		canStart: d.canStart === true ? true : undefined,
		startOrigin: typeof d.startOrigin === "string" ? d.startOrigin : undefined,
	};
}
