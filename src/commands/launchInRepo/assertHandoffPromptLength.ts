export const maxHandoffPromptLength = 1000;

export function assertHandoffPromptLength(prompt: string): void {
	if (prompt.length <= maxHandoffPromptLength) return;
	throw new Error(
		`The prompt is ${prompt.length} characters; the limit is ${maxHandoffPromptLength}. Cut it to the essentials, then re-run the same command with the shorter prompt`,
	);
}
