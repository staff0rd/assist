import { approveSlackPart } from "./approveSlackPart";
import type { SlackThreadRef } from "./parseSlackThreadRef";
import { printApprovedSlackParts } from "./printApprovedSlackParts";
import { readSlackParts } from "./readSlackParts";
import { recordSlackApproval } from "./recordSlackApproval";
import { slackApprovedParts } from "./slackApprovedParts";
import { writeSlackParts } from "./writeSlackParts";

type SlackThreadParts = {
	channel: string;
	channelId: string;
	thread?: SlackThreadRef;
	target: string;
	partFiles: string[];
	alsoToChannel: boolean;
};

export async function previewSlackThreadParts({
	channel,
	channelId,
	thread,
	target,
	partFiles,
	alsoToChannel: requested,
}: SlackThreadParts): Promise<void> {
	const bodies = readSlackParts(partFiles);
	const paths = writeSlackParts(channel, bodies);

	const approved = slackApprovedParts(channelId, thread?.ts);
	const parts: { path: string; alsoToChannel: boolean }[] = [];
	for (const [index, body] of bodies.entries()) {
		const path = paths[index];
		const alsoToChannel = await approveSlackPart({
			target: {
				channel,
				channelId,
				thread,
				part: { index: index + 1, total: bodies.length },
				alsoToChannel: thread ? requested : undefined,
			},
			body,
			path,
			approved,
		});
		parts.push({ path, alsoToChannel });
	}

	recordSlackApproval(
		bodies.map((text, index) => ({
			text,
			channelId,
			threadTs: thread?.ts,
			alsoToChannel: parts[index].alsoToChannel,
			inNewThread: !thread && index > 0,
		})),
	);
	printApprovedSlackParts({ thread, target, parts });
	approved.clear();
}
