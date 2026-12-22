import * as fs from "node:fs";

export function readTranscriptChunk(
	filePath: string,
	offset: number,
	maxBytes: number,
): Buffer | undefined {
	try {
		const fd = fs.openSync(filePath, "r");
		try {
			const buf = Buffer.alloc(maxBytes);
			return buf.subarray(0, fs.readSync(fd, buf, 0, buf.length, offset));
		} finally {
			fs.closeSync(fd);
		}
	} catch {
		return undefined;
	}
}
