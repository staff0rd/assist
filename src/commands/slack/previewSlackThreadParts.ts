import { mkdirSync, writeFileSync } from "node:fs";
import { approveSlackPart } from "./approveSlackPart";
import type { SlackThreadRef } from "./parseSlackThreadRef";
import { printApprovedSlackParts } from "./printApprovedSlackParts";
import { readSlackParts } from "./readSlackParts";
import { recordSlackApproval } from "./recordSlackApproval";
import { slackApprovedParts } from "./slackApprovedParts";
import { slackWorkingFile } from "./slackWorkingFile";

type SlackThreadParts = {
	channel: string;
	thread?: SlackThreadRef;
	target: string;
	partFiles: string[];
	alsoToChannel: boolean;
};

export async function previewSlackThreadParts({
	channel,
	thread,
	target,
	partFiles,
	alsoToChannel: requested,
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
	const parts: { path: string; alsoToChannel: boolean }[] = [];
	for (const [index, body] of bodies.entries()) {
		const path = paths[index];
		const alsoToChannel = await approveSlackPart({
			target: {
				channel,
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

	recordSlackApproval(bodies);
	printApprovedSlackParts({ channel, thread, target, parts });
	approved.clear();
}
