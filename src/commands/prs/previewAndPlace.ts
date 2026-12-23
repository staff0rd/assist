import { randomUUID } from "node:crypto";
import type { PreviewAttachment } from "../sessions/shared/PreviewAttachment";
import { awaitPreviewApproval } from "../sessions/shared/awaitPreviewApproval";
import { appendScreenshots } from "./appendScreenshots";
import type { CreateOptions } from "./buildCreateArgs";
import { chainAfterRaise } from "./chainAfterRaise";
import { enableAutoMerge } from "./enableAutoMerge";
import { placePr } from "./placePr";
import { stageScreenshots } from "./stageScreenshots";

export async function previewAndPlace(args: {
	sessionId: string;
	title: string;
	body: string;
	prNumber: number | null;
	currentBody?: string | undefined;
	options: CreateOptions;
	reviewAfter?: boolean;
	screenshots?: PreviewAttachment[];
}): Promise<void> {
	const decision = await awaitPreviewApproval("PR preview", {
		sessionId: args.sessionId,
		requestId: randomUUID(),
		title: args.title,
		body: args.body,
		previousBody: args.currentBody,
		prNumber: args.prNumber,
		draft: args.options.draft === true,
		reviewAfter: args.reviewAfter,
		screenshots: await stageScreenshots(args.screenshots),
	});

	const attachments = decision.screenshots ?? [];
	const body = appendScreenshots(args.body, attachments);
	const options =
		decision.draft === undefined
			? args.options
			: { ...args.options, draft: decision.draft };

	await placePr(args.prNumber, args.title, body, options, attachments);

	if (decision.autoMerge === true) enableAutoMerge();

	await chainAfterRaise(args.prNumber, decision);
}
