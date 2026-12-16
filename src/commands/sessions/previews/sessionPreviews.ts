import { sessionOpenPreviews } from "../shared/sessionOpenPreviews";
import { failWith } from "./failWith";
import { findDaemonSession } from "./findDaemonSession";
import { formatPreview } from "./formatPreview";

export async function sessionPreviews(
	sessionId: string,
	options: { json?: boolean },
): Promise<void> {
	try {
		const previews = sessionOpenPreviews(await findDaemonSession(sessionId));
		if (options.json) {
			console.log(JSON.stringify(previews, null, 2));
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
