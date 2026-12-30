import { rm } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";

const ATTEMPTS = 4;
const RETRY_DELAY_MS = 500;
const TRANSIENT_CODES = new Set([
	"EBUSY",
	"EMFILE",
	"ENFILE",
	"ENOTEMPTY",
	"EPERM",
]);

/**
 * Retries the whole tree rather than passing `maxRetries` to `rm`: Node applies
 * those at every folder level, so a locked nested folder multiplies the wait
 * per level, into minutes.
 */
export async function rmTreeWithRetries(path: string): Promise<void> {
	for (let attempt = 1; ; attempt++) {
		try {
			await rm(path, { recursive: true, force: true });
			return;
		} catch (error) {
			if (attempt >= ATTEMPTS || !isTransient(error)) throw error;
		}
		await delay(RETRY_DELAY_MS);
	}
}

function isTransient(error: unknown): boolean {
	const code = (error as NodeJS.ErrnoException | undefined)?.code;
	return code !== undefined && TRANSIENT_CODES.has(code);
}
