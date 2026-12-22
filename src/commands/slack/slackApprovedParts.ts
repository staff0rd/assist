import { loadJson, saveJson } from "../../shared/loadJson";

type ApprovedPart = {
	channel: string;
	thread: string | null;
	position: number;
	body: string;
	alsoToChannel?: boolean;
};

type ApprovedPartsFile = { approvals?: ApprovedPart[] };

const FILE = "slack/approved-parts.json";

export function slackApprovedParts(channel: string, threadTs?: string) {
	const thread = threadTs ?? null;
	const forTarget = (approval: ApprovedPart) =>
		approval.channel === channel && approval.thread === thread;
	const load = () => loadJson<ApprovedPartsFile>(FILE).approvals ?? [];
	const save = (approvals: ApprovedPart[]) => saveJson(FILE, { approvals });

	return {
		recall: (position: number, body: string) =>
			load().find(
				(approval) =>
					forTarget(approval) &&
					approval.position === position &&
					approval.body === body,
			),
		approve: (position: number, body: string, alsoToChannel: boolean) =>
			save([
				...load().filter(
					(approval) =>
						!(forTarget(approval) && approval.position === position),
				),
				{ channel, thread, position, body, alsoToChannel },
			]),
		clear: () => save(load().filter((approval) => !forTarget(approval))),
	};
}
