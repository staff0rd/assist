import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { getStoreDir, loadJson, saveJson } from "../../shared/loadJson";
import { slackSessionDir } from "./slackSessionDir";
import { webSessionId } from "./webSessionId";

type ApprovedPart = {
	channelId: string;
	thread: string | null;
	position: number;
	body: string;
	alsoToChannel?: boolean;
};

type ApprovedPartsFile = { approvals?: ApprovedPart[] };

export function slackApprovedParts(channelId: string, threadTs?: string) {
	const thread = threadTs ?? null;
	const sessionId = webSessionId();
	const file = join(
		sessionId ? slackSessionDir(sessionId) : "slack",
		"approved-parts.json",
	);
	const forTarget = (approval: ApprovedPart) =>
		approval.channelId === channelId && approval.thread === thread;
	const load = () => loadJson<ApprovedPartsFile>(file).approvals ?? [];
	const save = (approvals: ApprovedPart[]) => {
		mkdirSync(dirname(join(getStoreDir(), file)), { recursive: true });
		saveJson(file, { approvals });
	};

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
				{ channelId, thread, position, body, alsoToChannel },
			]),
		clear: () => save(load().filter((approval) => !forTarget(approval))),
	};
}
