import type { Command } from "commander";
import { internalCommand } from "../../../shared/internalCommand";
import { lazyAction } from "../../../shared/lazyAction";

const SESSION_ID =
	"Session id from assist sessions list (<node>:<id> for a linked node)";

function collect(value: string, previous: string[]): string[] {
	return [...previous, value];
}

export function registerPreviewCommands(cmd: Command): void {
	internalCommand(
		cmd
			.command("previews")
			.argument(
				"[session-id]",
				`${SESSION_ID}; defaults to the current session`,
			)
			.description(
				"Show a session's open previews, newest first: kind, title, id, body and a question form's options",
			)
			.option(
				"--json",
				"Print the open previews as a JSON array (empty when none)",
			)
			.action(lazyAction(() => import("./sessionPreviews"), "sessionPreviews")),
		"agents checking their own previews or driving other sessions",
	);

	internalCommand(
		cmd
			.command("close-preview")
			.argument(
				"[preview-id]",
				"Preview id from assist sessions previews, run in this session, or the ref given when it opened",
			)
			.description(
				"Close one of the current session's open previews without approving or rejecting it, discarding any comments not sent; the command waiting on it delivers nothing",
			)
			.option("--all", "Close every open preview in the current session")
			.action(lazyAction(() => import("./closePreview"), "closePreview")),
		"agents withdrawing their own previews",
	);

	internalCommand(
		cmd
			.command("decide")
			.argument("<session-id>", SESSION_ID)
			.description(
				"Answer a session's newest pending preview, unblocking the command waiting on it",
			)
			.option(
				"--approve [note]",
				"Approve (a manual check: works), optionally with a note",
			)
			.option(
				"--reject [note]",
				"Reject with a reason (a manual check: doesn't work; a question form: decline)",
			)
			.option(
				"--answer <choice>",
				"Answer a question form: <number|header>=<option label or own text>, or just <choice> for a single question; repeat per question or multi-select choice",
				collect,
				[],
			)
			.action(lazyAction(() => import("./decideSession"), "decideSession")),
		"agents driving other sessions",
	);
}
