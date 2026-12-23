import { normalizeUser } from "../../commands/sessions/shared/normalizeUser";
import { renderUserPrompt } from "../../commands/sessions/shared/renderUserPrompt";
import { claudeContentBlocksOf } from "./claudeContentBlocksOf";
import { claudeShellEvents } from "./claudeShellEvents";
import type { ConversationEvent } from "./types";

type Entry = Record<string, unknown>;

export function claudeUserEvents(
	entry: Entry,
	at?: string,
): ConversationEvent[] {
	if (entry.isCompactSummary) return compactionEvents(entry, at);
	const shell = claudeShellEvents(entry, at);
	const events = shell.events;
	const text = shell.textless
		? undefined
		: renderUserPrompt(entry, Number.POSITIVE_INFINITY);
	if (text) events.push({ kind: "message", role: "user", text, at });
	else {
		const normalized = normalizeUser(entry);
		if (normalized.kind === "interrupt") events.push({ kind: "interrupt", at });
		if (normalized.kind === "restart")
			events.push({ kind: "restart", killed: normalized.killed, at });
	}
	for (const block of claudeContentBlocksOf(contentOf(entry))) {
		if (block.type !== "tool_result" || block.is_error) continue;
		const body = resultText(block.content).trim();
		if (body) events.push({ kind: "toolResult", text: body, at });
	}
	return events;
}

/* why: Claude Code puts a system reminder listing the tools used before the
 * summary near its start; any later one is text the summary itself quotes. */
function compactionEvents(entry: Entry, at?: string): ConversationEvent[] {
	const text = resultText(contentOf(entry))
		.replace(/<system-reminder>[\s\S]*?<\/system-reminder>\s*/, "")
		.trim();
	return text ? [{ kind: "compaction", text, at }] : [];
}

function contentOf(entry: Entry): unknown {
	return (entry.message as { content?: unknown } | undefined)?.content;
}

function resultText(content: unknown): string {
	if (typeof content === "string") return content;
	return claudeContentBlocksOf(content)
		.filter((block) => block.type === "text")
		.map((block) => String(block.text ?? ""))
		.join("\n");
}
