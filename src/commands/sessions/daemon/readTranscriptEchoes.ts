import { readFile } from "node:fs/promises";
import type { TranscriptEcho } from "../shared/TranscriptEcho";
import { transcriptEchoPath } from "./transcriptEchoPath";

function parseEcho(line: string): TranscriptEcho[] {
	try {
		const echo = JSON.parse(line) as Partial<TranscriptEcho>;
		return typeof echo.at === "string" &&
			typeof echo.text === "string" &&
			typeof echo.command === "string"
			? [
					{
						at: echo.at,
						command: echo.command,
						text: echo.text,
						...(echo.ref && { ref: echo.ref }),
						...(echo.replies && { replies: echo.replies }),
						...(echo.closed && { closed: echo.closed }),
					},
				]
			: [];
	} catch {
		return [];
	}
}

export async function readTranscriptEchoes(
	conversationId: string,
): Promise<TranscriptEcho[]> {
	try {
		const raw = await readFile(transcriptEchoPath(conversationId), "utf8");
		return raw
			.split("\n")
			.flatMap((line) => (line.trim() ? parseEcho(line) : []));
	} catch {
		return [];
	}
}
