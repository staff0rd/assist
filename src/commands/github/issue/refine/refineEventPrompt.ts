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

function bullets(lines: string[]): string {
	return lines.map((line) => `- ${line}`).join("\n");
}

function fixPrompt(
	ref: string,
	event: Extract<RefineEvent, { kind: "fix" }>,
): string {
	const fix = `suggested fix "${event.label}"`;
	const replaced = event.criteria.length
		? `its replacement:\n${bullets(event.criteria)}`
		: "nothing (the fix removed it)";
	if (event.undone)
		return `Undid ${fix} on ${ref}: criterion ${event.criterion} is "${event.text}" again, in place of ${replaced}\nNo reply needed.`;
	const outcome = event.criteria.length
		? `replaced it with:\n${bullets(event.criteria)}`
		: "removed it.";
	return `Used ${fix} on ${ref} criterion ${event.criterion} "${event.text}": ${outcome}\nTake this as the story's current criteria. No reply needed.`;
}

function eventBody(ref: string, event: RefineEvent): string {
	if (event.kind === "verdict") return verdictPrompt(ref, event);
	if (event.kind === "fix") return fixPrompt(ref, event);
	return `Edited ${ref} in place:\n${bullets(event.changes)}\nTake these edits as the story's current text. No reply needed unless an edit raises a problem.`;
}

export function refineEventPrompt(event: RefineEvent): string {
	return `[Refine pane] ${eventBody(`${event.repo}#${event.number}`, event)}`;
}
