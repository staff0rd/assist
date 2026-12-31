import { requestDaemonReply } from "../daemon/requestDaemonReply";
import {
	type OpenPreviewSummary,
	openPreviewLine,
} from "../shared/openPreviewLine";
import { currentSessionId } from "./currentSessionId";
import { failWith } from "./failWith";

type CloseReply = {
	error?: string;
	closed?: OpenPreviewSummary[];
	open?: OpenPreviewSummary[];
};

function notOpenMessage(previewId: string, open: OpenPreviewSummary[]): string {
	return [
		`No preview ${previewId} is open in this session, so nothing was closed.`,
		...(open.length > 0
			? ["Open previews:", ...open.map(openPreviewLine)]
			: ["No previews are open."]),
	].join("\n");
}

export async function closePreview(
	previewId: string | undefined,
	options: { all?: boolean },
): Promise<void> {
	try {
		if ((previewId === undefined) === !options.all)
			throw new Error("Pass either a preview id or --all");
		const reply = await requestDaemonReply<CloseReply>(
			{
				type: "close-own-previews",
				sessionId: currentSessionId(),
				previewId,
				all: options.all,
			},
			"close-own-previews-result",
		);
		if (!reply)
			throw new Error(
				"The sessions daemon did not answer, so check assist sessions previews before assuming anything was closed",
			);
		if (reply.error) throw new Error(reply.error);
		const closed = reply.closed ?? [];
		if (previewId !== undefined && closed.length === 0)
			throw new Error(notOpenMessage(previewId, reply.open ?? []));
		if (closed.length === 0) console.log("No previews are open.");
		for (const { title } of closed)
			console.log(`Closed "${title}" without a decision.`);
	} catch (error) {
		failWith(error);
	}
}
