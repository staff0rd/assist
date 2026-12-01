import { postReportBatch } from "./postReportBatch";

const FLUSH_DELAY_MS = 1000;
const MAX_RETRY_DELAY_MS = 60_000;
const MAX_BATCH = 50;
const MAX_PENDING = 500;

export function createBatchReporter<T>(
	path: string,
	bodyKey: string,
): (entry: T) => void {
	let pending: T[] = [];
	let timer: ReturnType<typeof setTimeout> | undefined;
	let sending = false;
	let retryDelayMs = FLUSH_DELAY_MS;

	function schedule(delayMs: number): void {
		if (timer || sending) return;
		timer = setTimeout(() => {
			timer = undefined;
			void flush();
		}, delayMs);
	}

	async function flush(): Promise<void> {
		const batch = pending.slice(0, MAX_BATCH);
		if (batch.length === 0) return;
		sending = true;
		const delivered = await postReportBatch(path, { [bodyKey]: batch });
		sending = false;
		if (delivered) {
			pending = pending.slice(batch.length);
			retryDelayMs = FLUSH_DELAY_MS;
			if (pending.length > 0) schedule(0);
			return;
		}
		retryDelayMs = Math.min(retryDelayMs * 2, MAX_RETRY_DELAY_MS);
		schedule(retryDelayMs);
	}

	return (entry) => {
		pending = [...pending, entry].slice(-MAX_PENDING);
		schedule(FLUSH_DELAY_MS);
	};
}
