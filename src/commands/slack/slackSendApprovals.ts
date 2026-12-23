import { randomUUID } from "node:crypto";
import { mkdirSync, readdirSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { getStoreDir, loadJson, saveJson } from "../../shared/loadJson";
import { slackSessionDir } from "./slackSessionDir";

export type SlackSend = {
	text: string;
	channelId: string;
	threadTs?: string;
	alsoToChannel: boolean;
};

/** `inNewThread` is a reply to a thread whose ts was unknown at approval, so any ts matches. */
export type SlackSendApproval = SlackSend & { inNewThread?: boolean };

const normalise = (text: string) => text.replace(/\r\n?/g, "\n").trim();

function covers(approval: Partial<SlackSendApproval>, send: SlackSend) {
	return (
		approval.text === normalise(send.text) &&
		approval.channelId === send.channelId &&
		approval.alsoToChannel === send.alsoToChannel &&
		(approval.inNewThread
			? send.threadTs !== undefined
			: approval.threadTs === send.threadTs)
	);
}

export function slackSendApprovals(sessionId: string) {
	const relativeDir = join(slackSessionDir(sessionId), "sends");
	const dir = join(getStoreDir(), relativeDir);

	const approvalFiles = () => {
		try {
			return readdirSync(dir).filter((name) => name.endsWith(".json"));
		} catch {
			return [];
		}
	};
	// why: only one of two concurrent sends can unlink the file, so an approval is never used twice
	const claim = (name: string) => {
		try {
			unlinkSync(join(dir, name));
			return true;
		} catch {
			return false;
		}
	};

	return {
		record(approvals: SlackSendApproval[]): void {
			mkdirSync(dir, { recursive: true });
			for (const approval of approvals)
				saveJson<SlackSendApproval>(join(relativeDir, `${randomUUID()}.json`), {
					...approval,
					text: normalise(approval.text),
				});
		},
		consume(send: SlackSend): boolean {
			return approvalFiles().some(
				(name) =>
					covers(
						loadJson<Partial<SlackSendApproval>>(join(relativeDir, name)),
						send,
					) && claim(name),
			);
		},
	};
}
