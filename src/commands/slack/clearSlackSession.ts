import { rmSync } from "node:fs";
import { join } from "node:path";
import { getStoreDir } from "../../shared/loadJson";
import { slackSessionDir } from "./slackSessionDir";

export function clearSlackSession(sessionId: string): void {
	rmSync(join(getStoreDir(), slackSessionDir(sessionId)), {
		recursive: true,
		force: true,
	});
}
