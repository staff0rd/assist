import { readFile } from "node:fs/promises";

export type ResumedIdle = { tokens: number; lastTurnEnd: number };

function assistantTimestamp(line: string): number | undefined {
	try {
		const entry = JSON.parse(line);
		if (entry.type !== "assistant" || entry.isSidechain) return undefined;
		const at = Date.parse(entry.timestamp);
		return Number.isNaN(at) ? undefined : at;
	} catch {
		return undefined;
	}
}

export async function readLastTurnEnd(
	transcriptPath: string,
): Promise<number | undefined> {
	const lines = (await readFile(transcriptPath, "utf8")).split("\n");
	for (let i = lines.length - 1; i >= 0; i--) {
		const at = assistantTimestamp(lines[i]);
		if (at !== undefined) return at;
	}
	return undefined;
}
