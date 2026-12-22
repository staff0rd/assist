import {
	reviewProposedSlackMessage,
	type SlackTarget,
} from "./reviewProposedSlackMessage";
import type { slackApprovedParts } from "./slackApprovedParts";

type ProposedSlackPart = {
	target: SlackTarget & Required<Pick<SlackTarget, "part">>;
	body: string;
	path: string;
	approved: ReturnType<typeof slackApprovedParts>;
};

export async function approveSlackPart({
	target,
	body,
	path,
	approved,
}: ProposedSlackPart): Promise<boolean> {
	const position = target.part.index;
	const remembered = approved.recall(position, body);
	if (remembered) return remembered.alsoToChannel ?? false;

	const decision = await reviewProposedSlackMessage(target, body, path);
	const alsoToChannel =
		decision?.alsoToChannel ?? target.alsoToChannel ?? false;
	approved.approve(position, body, alsoToChannel);
	return alsoToChannel;
}
