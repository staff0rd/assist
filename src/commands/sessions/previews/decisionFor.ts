import type { PreviewDecision } from "../shared/PreviewDecision";
import type { PrPreview } from "../shared/SessionInfoBase";
import { checkDecision } from "./checkDecision";
import type { DecideOptions } from "./DecideOptions";
import { noteOf } from "./noteOf";
import { questionDecision } from "./questionDecision";

function reviewDecision(
	preview: PrPreview,
	options: DecideOptions,
): PreviewDecision {
	if (options.reject)
		return { decision: "reject", reason: noteOf(options.reject) };
	const note = noteOf(options.approve);
	return {
		decision: "approve",
		comments: note ? [{ quote: preview.title, note }] : [],
	};
}

export function decisionFor(
	preview: PrPreview,
	options: DecideOptions,
): PreviewDecision {
	if (preview.kind === "browser-request")
		throw new Error(
			"Only the user can answer a browser request, in the session's preview pane or in Firefox",
		);
	const picked = [options.approve, options.reject].filter(Boolean).length;
	if (picked > 1)
		throw new Error("Pass either --approve or --reject, not both");
	if (preview.kind === "question") return questionDecision(preview, options);
	if (options.answer?.length)
		throw new Error(
			`--answer only applies to a question form; this preview is ${preview.kind ?? "pr"}`,
		);
	if (picked === 0) throw new Error("Pass --approve [note] or --reject [note]");
	if (preview.docsApproval && options.approve)
		throw new Error(
			"Only the user can approve docs pages, in the session's preview pane",
		);
	if (preview.kind === "check") return checkDecision(options);
	return reviewDecision(preview, options);
}
