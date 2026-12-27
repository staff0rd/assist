import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { daemonPaths } from "../../../daemon/daemonPaths";
import type { UpdateAttempt } from "./types";

const defaultPath = join(daemonPaths.dir, "extension-update-attempt.json");

export function updateAttemptFile(path = defaultPath) {
	return {
		get(): UpdateAttempt | undefined {
			try {
				return JSON.parse(readFileSync(path, "utf8")) as UpdateAttempt;
			} catch {
				return undefined;
			}
		},
		set(attempt: UpdateAttempt): void {
			mkdirSync(dirname(path), { recursive: true });
			writeFileSync(path, `${JSON.stringify(attempt, null, 2)}\n`);
		},
	};
}
