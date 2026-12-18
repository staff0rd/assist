import { foreignLockHolder, type LockHolder } from "./acquireLock";

const pollIntervalMs = 250;
const lockHolderExitTimeoutMs = 15_000;

export async function awaitLockHolderExit(
	itemId: number,
	timeoutMs = lockHolderExitTimeoutMs,
): Promise<LockHolder | null> {
	const deadline = Date.now() + timeoutMs;
	let holder = foreignLockHolder(itemId);
	while (holder && Date.now() < deadline) {
		await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
		holder = foreignLockHolder(itemId);
	}
	return holder;
}
