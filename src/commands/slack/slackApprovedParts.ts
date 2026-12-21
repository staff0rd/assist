import { loadJson, saveJson } from "../../shared/loadJson";

type ApprovedPart = {
	channel: string;
	thread: string | null;
	position: number;
	body: string;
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
		isApproved: (position: number, body: string) =>
			load().some(
				(approval) =>
					forTarget(approval) &&
					approval.position === position &&
					approval.body === body,
			),
		approve: (position: number, body: string) =>
			save([
				...load().filter(
					(approval) =>
						!(forTarget(approval) && approval.position === position),
				),
				{ channel, thread, position, body },
			]),
		clear: () => save(load().filter((approval) => !forTarget(approval))),
	};
}
