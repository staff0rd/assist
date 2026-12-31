import { sessionOpenPreviews } from "../shared/sessionOpenPreviews";
import { currentSessionId } from "./currentSessionId";
import { failWith } from "./failWith";
import { findDaemonSession } from "./findDaemonSession";
import { formatPreview } from "./formatPreview";

export async function sessionPreviews(
	id: string | undefined,
	options: { json?: boolean },
): Promise<void> {
	try {
		const sessionId = id ?? currentSessionId();
		const previews = sessionOpenPreviews(await findDaemonSession(sessionId));
		if (options.json) {
			console.log(
				JSON.stringify(
					previews.map((p) => ({ id: p.requestId, ...p })),
					null,
					2,
				),
			);
			return;
		}
		if (previews.length === 0) {
			console.log(`Session ${sessionId} has no pending preview.`);
			return;
		}
		console.log(previews.map((p) => formatPreview(p).join("\n")).join("\n\n"));
	} catch (error) {
		failWith(error);
	}
}
