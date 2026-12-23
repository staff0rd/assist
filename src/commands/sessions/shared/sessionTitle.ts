import { isDraftCommand } from "./isDraftCommand";
import { sessionTitlePrompt } from "./sessionTitlePrompt";
import type { SessionInfoBase } from "./SessionInfoBase";

export function sessionTitle(session: SessionInfoBase): string {
	const { activity } = session;
	if (session.title) return session.title;
	if (activity?.kind === "backlog") {
		return activity.itemName ?? session.generatedTitle ?? session.name;
	}
	if (isDraftCommand(session.assistArgs?.[0]) && activity?.itemName) {
		return activity.itemName;
	}
	switch (session.commandType) {
		case "assist":
			return (
				session.generatedTitle ??
				awaitingTitle(session) ??
				assistPrompt(session.assistArgs) ??
				session.assistArgs?.[0] ??
				session.name
			);
		case "run":
			return session.runName ? `run: ${session.runName}` : session.name;
		default:
			return session.generatedTitle ?? session.name;
	}
}

// The prompt text (when the user entered one) is the trailing non-flag arg,
// e.g. ["draft", "--once", "add dark mode"] -> "add dark mode"
function awaitingTitle(session: SessionInfoBase): string | undefined {
	return sessionTitlePrompt(session) ? `Session ${session.id}` : undefined;
}

function assistPrompt(args?: string[]): string | undefined {
	const rest = args?.slice(1).filter((a) => !a.startsWith("--"));
	return rest?.[rest.length - 1];
}
