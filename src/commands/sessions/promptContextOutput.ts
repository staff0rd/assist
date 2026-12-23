/** The UserPromptSubmit hook output that adds context beside the user's message; Claude Code and Codex read the same shape. */
export function promptContextOutput(additionalContext: string): string {
	return JSON.stringify({
		hookSpecificOutput: {
			hookEventName: "UserPromptSubmit",
			additionalContext,
		},
	});
}
