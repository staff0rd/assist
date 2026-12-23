import { isAgentHarness } from "../../lib/isAgentHarness";

/** Outside a web session: the prompt to send, or undefined once an agent has been told to confirm it in chat first. */
export function confirmHandoffInChat(
	mode: string,
	prompt: string,
	confirmed: boolean | undefined,
	startsAt?: string,
): string | undefined {
	if (confirmed || !isAgentHarness()) return prompt;
	console.log(prompt);
	if (startsAt) console.log(`\n${startsAt}`);
	console.log(
		`\nDraft only: no ${mode} session was started. Show this prompt${startsAt ? " and where it starts" : ""} in the chat, apply any changes the user asks for, then re-run with --confirmed to start the session.`,
	);
	return undefined;
}
