import { alsoToChannelText } from "./alsoToChannelText";
import type { SlackThreadRef } from "./parseSlackThreadRef";

type ApprovedSlackParts = {
	channel: string;
	thread?: SlackThreadRef;
	target: string;
	parts: { path: string; alsoToChannel: boolean }[];
};

export function printApprovedSlackParts({
	channel,
	thread,
	target,
	parts,
}: ApprovedSlackParts): void {
	const total = parts.length;
	console.log(
		`Approved for ${target}. The ${total} bodies to post, in thread order, are at:`,
	);
	for (const [index, { path, alsoToChannel }] of parts.entries()) {
		const line = `${index + 1}/${total} ${path}`;
		console.log(
			thread ? `${line} — ${alsoToChannelText(alsoToChannel)}` : line,
		);
	}
	console.log(
		thread
			? `Post every part as a reply with thread_ts ${thread.ts}, and the reply_broadcast beside its path.`
			: `Post 1/${total} to ${channel}, then the rest with the thread_ts it returns.`,
	);
}
