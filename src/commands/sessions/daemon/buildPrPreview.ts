import { docsApprovalSchema } from "../../docsApproval/docsApprovalSchema";
import { newSessionDetailsSchema } from "../shared/newSessionDetailsSchema";
import type { PrPreview, PreviewKind } from "../shared/SessionInfoBase";
import { toAttachments } from "../shared/toAttachments";
import { backlogItemFields } from "./backlogItemFields";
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
		...backlogItemFields(d, kind),
		newSession:
			kind === "new-session"
				? newSessionDetailsSchema.safeParse(d.newSession).data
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
		docsApproval:
			kind === "ask"
				? docsApprovalSchema.safeParse(d.docsApproval).data
				: undefined,
	};
}
