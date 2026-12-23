import { randomUUID } from "node:crypto";
import { mkdirSync, readdirSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { getStoreDir, loadJson, saveJson } from "../../shared/loadJson";
import { slackSessionDir } from "./slackSessionDir";

type SlackSendApproval = { text?: string };

const normalise = (text: string) => text.replace(/\r\n?/g, "\n").trim();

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
		record(texts: string[]): void {
			mkdirSync(dir, { recursive: true });
			for (const text of texts)
				saveJson<SlackSendApproval>(join(relativeDir, `${randomUUID()}.json`), {
					text: normalise(text),
				});
		},
		consume(text: string): boolean {
			const wanted = normalise(text);
			return approvalFiles().some(
				(name) =>
					loadJson<SlackSendApproval>(join(relativeDir, name)).text ===
						wanted && claim(name),
			);
		},
	};
}
