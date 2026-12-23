import { newSessionDetailsSchema } from "../shared/newSessionDetailsSchema";
import type { PrPreview, PreviewKind } from "../shared/SessionInfoBase";
import { toAttachments } from "../shared/toAttachments";
import { parsePreviewMetadata } from "./parsePreviewMetadata";
import { parsePreviewTitleLink } from "./parsePreviewTitleLink";

export function buildPrPreview(
	d: Record<string, unknown>,
	kind: PreviewKind,
	prNumber: number | null,
): PrPreview {
	const draft = d.draft === true;
	return {
		requestId: d.requestId as string,
		title: d.title as string,
		titleLink: parsePreviewTitleLink(d.titleLink),
		body: d.body as string,
		previousBody:
			typeof d.previousBody === "string" ? d.previousBody : undefined,
		prNumber,
		kind,
		itemType:
			kind === "backlog-item"
				? d.itemType === "bug"
					? "bug"
					: "story"
				: undefined,
		newSession:
			kind === "new-session"
				? newSessionDetailsSchema.safeParse(d.newSession).data
				: undefined,
		canStart: kind === "backlog-item" && d.canStart === true ? true : undefined,
		startOrigin:
			kind === "backlog-item" && typeof d.startOrigin === "string"
				? d.startOrigin
				: undefined,
		draft: kind === "pr" && prNumber === null ? draft : undefined,
		reviewAfter:
			kind === "pr" && typeof d.reviewAfter === "boolean"
				? d.reviewAfter
				: undefined,
		alsoToChannel:
			kind === "slack-post" && typeof d.alsoToChannel === "boolean"
				? d.alsoToChannel
				: undefined,
		metadata: parsePreviewMetadata(d.metadata),
		screenshots: toAttachments(d.screenshots),
		locateComments: d.locateComments === true ? true : undefined,
	};
}
