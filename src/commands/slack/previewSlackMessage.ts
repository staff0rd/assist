import { mkdirSync, writeFileSync } from "node:fs";
import { alsoToChannelText } from "./alsoToChannelText";
import type { SlackThreadRef } from "./parseSlackThreadRef";
import { recordSlackApproval } from "./recordSlackApproval";
import { reviewProposedSlackMessage } from "./reviewProposedSlackMessage";
import { slackWorkingFile } from "./slackWorkingFile";

type SlackMessage = {
	channel: string;
	thread?: SlackThreadRef;
	target: string;
	body: string;
	alsoToChannel: boolean;
};

export async function previewSlackMessage({
	channel,
	thread,
	target,
	body,
	alsoToChannel: requested,
}: SlackMessage): Promise<void> {
	const { dir, bodyPath } = slackWorkingFile(channel);
	mkdirSync(dir, { recursive: true });
	writeFileSync(bodyPath, `${body}\n`);

	const decision = await reviewProposedSlackMessage(
		{ channel, thread, alsoToChannel: thread ? requested : undefined },
		body,
		bodyPath,
	);

	recordSlackApproval([body]);

	if (thread) {
		const alsoToChannel = decision?.alsoToChannel ?? requested;
		console.log(`${alsoToChannelText(alsoToChannel)}.`);
	}
	console.log(`Approved for ${target}. The body to post is at:`);
	console.log(bodyPath);
}
