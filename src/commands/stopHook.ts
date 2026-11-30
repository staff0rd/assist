import { readFileSync } from "node:fs";
import { readStdin } from "../lib/readStdin";
import { decideDraftGate } from "./stopHook/decideDraftGate";

function readTranscriptLines(raw: string): string[] | undefined {
	try {
		const path: unknown = JSON.parse(raw).transcript_path;
		if (typeof path !== "string") return undefined;
		return readFileSync(path, "utf8").split("\n");
	} catch {
		return undefined;
	}
}

export async function stopHook(): Promise<void> {
	const lines = readTranscriptLines(await readStdin());
	if (!lines) return;
	const reason = decideDraftGate(lines);
	if (reason) console.log(JSON.stringify({ decision: "block", reason }));
}
