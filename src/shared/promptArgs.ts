/** The positional prompt for a CLI, shielded so one opening with a dash (a markdown list) is not parsed as an option. */
export function promptArgs(prompt: string | undefined): string[] {
	if (!prompt) return [];
	return prompt.startsWith("-") ? ["--", prompt] : [prompt];
}
