import { conversationOf } from "../shared/conversationOf";
import type { PrPreview } from "../shared/SessionInfoBase";
import type { TranscriptEcho } from "../shared/TranscriptEcho";
import { appendTranscriptEcho } from "./appendTranscriptEcho";
import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";
import { paneEchoText } from "./paneEcho/paneEchoText";
import { questionReplies } from "./paneEcho/questionReplies";
import type { OpenPreview } from "./types";

const replyCommands: Partial<Record<NonNullable<PrPreview["kind"]>, string>> = {
	question: "ask-question",
	check: "ask-check",
	ask: "ask",
	"backlog-item": "backlog",
	rule: "rules",
	design: "ask-design",
	"browser-request": "browser",
};

function echoOf(
	preview: PrPreview,
	d: Record<string, unknown>,
): Omit<TranscriptEcho, "at"> | undefined {
	const command =
		preview.newSession?.type ?? (preview.kind && replyCommands[preview.kind]);
	if (d.dismissed === true && d.restart !== true) {
		const { title, kind, prNumber, itemType, newSession } = preview;
		return {
			command: command ?? "",
			text: "Closed without a decision",
			closed: { title, kind, prNumber, itemType, newSession },
		};
	}
	const text = command ? paneEchoText(preview, d) : "";
	if (!command || !text) return undefined;
	return preview.kind === "question"
		? { command, text, replies: questionReplies(preview, d) }
		: { command, text };
}

export function recordPaneEcho(
	session: Session,
	{ preview, ref }: Pick<OpenPreview, "preview" | "ref">,
	d: Record<string, unknown>,
): void {
	if (!session.pty?.sdk) return;
	const echo = echoOf(preview, d);
	const conversationId = conversationOf(session)?.id;
	if (!echo || !conversationId) return;
	const at = new Date().toISOString();
	appendTranscriptEcho(conversationId, { at, ...echo, ...(ref && { ref }) });
	session.lastEchoAt = at;
	daemonLog(`session ${session.id} recorded ${preview.kind} reply text`);
}
