import { findDraftPromise } from "./findDraftPromise";

type Block = { type?: string; text?: string; name?: string; input?: unknown };
type Entry = {
	type?: string;
	isMeta?: boolean;
	isSidechain?: boolean;
	message?: { content?: unknown };
};

const DRAFTED =
	/\bassist\s+(?:backlog\s+(?:add|propose)\b|(?:draft|bug)\b[^\n]*\s--repo\b)/;

function blocksOf(entry: Entry): Block[] {
	const content = entry.message?.content;
	return Array.isArray(content) ? content : [];
}

function isPrompt(entry: Entry): boolean {
	if (entry.type !== "user" || entry.isMeta || entry.isSidechain) return false;
	const content = entry.message?.content;
	if (typeof content === "string") return !content.startsWith("<");
	const blocks = blocksOf(entry);
	return (
		blocks.some(
			(b) => b.type === "text" && !String(b.text ?? "").startsWith("<"),
		) && !blocks.some((b) => b.type === "tool_result")
	);
}

function inputField(block: Block, key: string): string {
	const input = block.input as Record<string, unknown> | undefined;
	return String(input?.[key] ?? "");
}

function drafts(block: Block): boolean {
	if (block.type !== "tool_use") return false;
	if (block.name === "Skill")
		return /^(?:.*:)?draft$/.test(inputField(block, "skill"));
	return block.name === "Bash" && DRAFTED.test(inputField(block, "command"));
}

function parseLines(lines: string[]): Entry[] {
	return lines.flatMap((line) => {
		try {
			return [JSON.parse(line) as Entry];
		} catch {
			return [];
		}
	});
}

function lastPromptIndex(entries: Entry[]): number {
	for (let i = entries.length - 1; i >= 0; i--)
		if (isPrompt(entries[i])) return i;
	return -1;
}

export function decideDraftGate(lines: string[]): string | undefined {
	const entries = parseLines(lines);
	const blocks = entries
		.slice(lastPromptIndex(entries) + 1)
		.filter((e) => e.type === "assistant" && !e.isSidechain)
		.flatMap(blocksOf);
	const lastText = blocks.filter((b) => b.type === "text").at(-1)?.text ?? "";
	const promise = findDraftPromise(lastText);
	if (!promise || blocks.some(drafts)) return undefined;
	return `Your reply says "${promise}" but this turn made no backlog draft (no /draft skill call, no \`assist backlog add\`/\`propose\`). Do the draft now in this turn, or remove the promise from your reply.`;
}
