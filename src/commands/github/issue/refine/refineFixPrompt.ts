import type { RefineEvent } from "./refineEventRequestSchema";

function bullets(lines: string[]): string {
	return lines.map((line) => `- ${line}`).join("\n");
}

export function refineFixPrompt(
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
