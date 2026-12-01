import type { browserApi } from "./browserApi";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const START_DELAY_MS = 300;
const POLL_MS = 100;
const SETTLE_TIMEOUT_MS = 10_000;

const pause = (ms: number) =>
	new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function settledTabUrl(
	api: Api,
	tabId: number,
	fallbackUrl: string,
): Promise<string> {
	const get = api.tabs.get;
	if (!get) return fallbackUrl;
	await pause(START_DELAY_MS);
	const deadline = Date.now() + SETTLE_TIMEOUT_MS;
	for (;;) {
		const tab = await get(tabId).catch(() => undefined);
		if (!tab || tab.status !== "loading" || Date.now() >= deadline)
			return tab?.url ?? fallbackUrl;
		await pause(POLL_MS);
	}
}
