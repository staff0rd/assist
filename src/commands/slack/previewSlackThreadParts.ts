import { mkdirSync, writeFileSync } from "node:fs";
import type { SlackThreadRef } from "./parseSlackThreadRef";
import { readSlackParts } from "./readSlackParts";
import { reviewProposedSlackMessage } from "./reviewProposedSlackMessage";
import { slackApprovedParts } from "./slackApprovedParts";
import { slackWorkingFile } from "./slackWorkingFile";

type SlackThreadParts = {
	channel: string;
	thread?: SlackThreadRef;
	target: string;
	partFiles: string[];
};

export async function previewSlackThreadParts({
	channel,
	thread,
	target,
	partFiles,
}: SlackThreadParts): Promise<void> {
	const bodies = readSlackParts(partFiles);
	const { dir } = slackWorkingFile(channel);
	mkdirSync(dir, { recursive: true });
	const paths = bodies.map((body, index) => {
		const { bodyPath } = slackWorkingFile(channel, index + 1);
		writeFileSync(bodyPath, `${body}\n`);
		return bodyPath;
	});

	const approved = slackApprovedParts(channel, thread?.ts);
	for (const [index, body] of bodies.entries()) {
		const position = index + 1;
		if (approved.isApproved(position, body)) continue;
		await reviewProposedSlackMessage(
			{ channel, thread, part: { index: position, total: bodies.length } },
			body,
			paths[index],
		);
		approved.approve(position, body);
	}

	console.log(
		`Approved for ${target}. The ${bodies.length} bodies to post, in thread order, are at:`,
	);
	paths.forEach((path, index) =>
		console.log(`${index + 1}/${paths.length} ${path}`),
	);
	console.log(
		thread
			? `Post every part as a reply with thread_ts ${thread.ts}.`
			: `Post 1/${paths.length} to ${channel}, then the rest with the thread_ts it returns.`,
	);
	approved.clear();
}
