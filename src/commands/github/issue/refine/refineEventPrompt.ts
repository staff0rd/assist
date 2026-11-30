import type { RefineEvent } from "./refineEventRequestSchema";
import { refineFixPrompt } from "./refineFixPrompt";
import { refineStoryRef } from "./refineStoryRef";
import { refineStructurePrompt } from "./refineStructurePrompt";

const VERDICT_LABELS = { ok: "Good", work: "Needs work" } as const;

function replyHint(
	event: Extract<RefineEvent, { kind: "verdict" }>,
	ref: string,
): string {
	if (event.number === 0)
		return "This story is not on GitHub yet, so the pane cannot take a refine-reply for it; answer in the session, then end your turn.";
	return `Answer in the pane with \`assist github issue refine-reply ${ref} ${event.criterion} --revise "<new wording>"\` and/or \`--reply "<reply or question>"\`, then end your turn; the pane stays open and nothing is pushed to GitHub.`;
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
	return `Marked ${label}: ${subject}.${note ? `\nNote: ${note}` : ""}\n${replyHint(event, ref)}`;
}

function eventBody(event: RefineEvent): string {
	if (event.kind === "verdict")
		return verdictPrompt(refineStoryRef(event), event);
	if (event.kind === "fix")
		return refineFixPrompt(refineStoryRef(event), event);
	if (event.kind === "edit")
		return `Edited ${refineStoryRef(event)} in place:\n${event.changes.map((c) => `- ${c}`).join("\n")}\nTake these edits as the story's current text. No reply needed unless an edit raises a problem.`;
	return `${refineStructurePrompt(event)} No reply needed.`;
}

export function refineEventPrompt(event: RefineEvent): string {
	return `[Refine pane] ${eventBody(event)}`;
}
