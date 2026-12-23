import { mkdirSync, writeFileSync } from "node:fs";
import { alsoToChannelText } from "./alsoToChannelText";
import type { SlackThreadRef } from "./parseSlackThreadRef";
import { recordSlackApproval } from "./recordSlackApproval";
import { reviewProposedSlackMessage } from "./reviewProposedSlackMessage";
import { slackWorkingFile } from "./slackWorkingFile";

type SlackMessage = {
	channel: string;
	channelId: string;
	thread?: SlackThreadRef;
	target: string;
	body: string;
	alsoToChannel: boolean;
};

export async function previewSlackMessage({
	channel,
	channelId,
	thread,
	target,
	body,
	alsoToChannel: requested,
}: SlackMessage): Promise<void> {
	const { dir, bodyPath } = slackWorkingFile(channel);
	mkdirSync(dir, { recursive: true });
	writeFileSync(bodyPath, `${body}\n`);

	const decision = await reviewProposedSlackMessage(
		{
			channel,
			channelId,
			thread,
			alsoToChannel: thread ? requested : undefined,
		},
		body,
		bodyPath,
	);

	const alsoToChannel = decision?.alsoToChannel ?? requested;
	recordSlackApproval([
		{ text: body, channelId, threadTs: thread?.ts, alsoToChannel },
	]);

	if (thread) console.log(`${alsoToChannelText(alsoToChannel)}.`);
	console.log(`Approved for ${target}. The body to post is at:`);
	console.log(bodyPath);
}
