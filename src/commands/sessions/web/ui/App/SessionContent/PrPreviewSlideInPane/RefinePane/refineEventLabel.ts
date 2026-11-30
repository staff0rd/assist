import type { RefineEvent } from "../../../../../../../github/issue/refine/refineEventRequestSchema";

const VERDICTS = { ok: "Good", work: "Needs work" } as const;

export function refineEventLabel(event: RefineEvent): string {
	const ref = `#${event.number}`;
	if (event.kind === "edit") return `Edited ${ref}`;
	if (event.kind === "fix")
		return `${event.undone ? "Undid" : "Used"} "${event.label}" on ${ref} criterion ${event.criterion}`;
	const verdict = event.verdict ? VERDICTS[event.verdict] : "Verdict cleared";
	const note = event.note?.trim() ? " with note" : "";
	return `${verdict}${note} on ${ref} criterion ${event.criterion}`;
}
