import { readTranscriptChunk } from "./readTranscriptChunk";

export function readTranscriptHead(
	filePath: string,
	maxBytes = 65_536,
): string | undefined {
	return readTranscriptChunk(filePath, 0, maxBytes)?.toString("utf8");
}
