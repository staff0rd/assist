import type { RefineEvent } from "./refineEventRequestSchema";

const VERDICT_LABELS = { ok: "Good", work: "Needs work" } as const;

function replyHint(ref: string, criterion: number | string): string {
	return `Answer in the pane with \`assist github issue refine-reply ${ref} ${criterion} --revise "<new wording>"\` and/or \`--reply "<reply or question>"\`, then end your turn; the pane stays open and nothing is pushed to GitHub.`;
}

function verdictPrompt(
	ref: string,
	event: Extract<RefineEvent, { kind: "verdict" }>,
): string {
	const subject = `${ref} criterion ${event.criterion} "${event.text}"`;
	if (!event.verdict) return `Verdict cleared on ${subject}. No reply needed.`;
	const label = VERDICT_LABELS[event.verdict];
	const note = event.note?.trim();
	if (event.verdict === "ok")
		return `Marked ${label}: ${subject}. No reply needed.`;
	return `Marked ${label}: ${subject}.${note ? `\nNote: ${note}` : ""}\n${replyHint(ref, event.criterion)}`;
}

export function refineEventPrompt(event: RefineEvent): string {
	const ref = `${event.repo}#${event.number}`;
	const body =
		event.kind === "verdict"
			? verdictPrompt(ref, event)
			: `Edited ${ref} in place:\n${event.changes.map((c) => `- ${c}`).join("\n")}\nTake these edits as the story's current text. No reply needed unless an edit raises a problem.`;
	return `[Refine pane] ${body}`;
}
