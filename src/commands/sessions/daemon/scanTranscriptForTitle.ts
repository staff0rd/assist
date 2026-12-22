import type {
	ConversationEvent,
	ConversationReader,
} from "../../../shared/harnessAdapters/types";
import { readTranscriptChunk } from "../summarise/readTranscriptChunk";
import { daemonLog } from "./daemonLog";
import type { TitleScan } from "./TitleScan";
import { transcriptTextEvents } from "./transcriptTextEvents";
import type { Session } from "./types";

const CHUNK_BYTES = 256 * 1024;
export const TITLE_SCAN_MAX_BYTES = 8 * 1024 * 1024;

const NEWLINE = 0x0a;

function scanOf(session: Session, filePath: string): TitleScan {
	if (session.titleScan?.filePath !== filePath)
		session.titleScan = { filePath, offset: 0, events: [] };
	return session.titleScan;
}

/** Reads on from where the session's last scan stopped, until `find` has enough. */
export function scanTranscriptForTitle(
	session: Session,
	reader: ConversationReader,
	filePath: string,
	find: (events: ConversationEvent[]) => string | undefined,
): string | undefined {
	const scan = scanOf(session, filePath);
	const known = find(scan.events);
	if (known || scan.offset >= TITLE_SCAN_MAX_BYTES) return known;

	let position = scan.offset;
	let partialLine: Buffer = Buffer.alloc(0);
	while (position < TITLE_SCAN_MAX_BYTES) {
		const chunk = readTranscriptChunk(
			filePath,
			position,
			Math.min(CHUNK_BYTES, TITLE_SCAN_MAX_BYTES - position),
		);
		if (!chunk?.length) return undefined;
		position += chunk.length;

		const pending = Buffer.concat([partialLine, chunk]);
		const end = pending.lastIndexOf(NEWLINE) + 1;
		partialLine = pending.subarray(end);
		if (end === 0) continue;

		scan.offset += end;
		scan.events.push(
			...transcriptTextEvents(reader, pending.toString("utf8", 0, end)),
		);
		const found = find(scan.events);
		if (found) return found;
	}

	scan.offset = TITLE_SCAN_MAX_BYTES;
	daemonLog(
		`session ${session.id} found no title context in the first ${TITLE_SCAN_MAX_BYTES} transcript bytes; giving up`,
	);
	return undefined;
}
