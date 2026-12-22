import type { GrantProgress } from "../../../extension/browserLink/types";

export function describeGrantProgress({
	state,
	wants,
	ms,
}: GrantProgress): string {
	if (state === "waiting") return `waiting for the user to let assist ${wants}`;
	const opened = state === "opened" ? "opened" : "had not opened";
	return `the prompt to let assist ${wants} ${opened} after ${ms}ms`;
}
