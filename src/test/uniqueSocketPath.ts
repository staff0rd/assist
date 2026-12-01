import { randomUUID } from "node:crypto";
import { join } from "node:path";

export function uniqueSocketPath(dir: string): string {
	return process.platform === "win32"
		? String.raw`\\.\pipe\assist-test-${randomUUID()}`
		: join(dir, "daemon.sock");
}
