import { setTimeout as sleep } from "node:timers/promises";
import type { WindowOwner } from "../../../../extension/browserLink/types";
import { windowMarker } from "../../../../extension/browserLink/windowMarker";
import type { agentTabs } from "./agentTabs";

const LOAD_TIMEOUT_MS = 3_000;
const POLL_MS = 250;

type Tabs = ReturnType<typeof agentTabs>;

// why: Firefox does not reopen a tab whose page had not started to load
async function untilLoaded(
	tabs: Tabs,
	owner: WindowOwner,
	code: string,
): Promise<void> {
	const deadline = Date.now() + LOAD_TIMEOUT_MS;
	while (Date.now() < deadline) {
		const open = await tabs(owner, { action: "list" });
		if (open.some(({ url }) => windowMarker.read(url)?.code === code)) return;
		await sleep(POLL_MS);
	}
}

/** Marks an owner's window, if it has one, resolving to the tab that does. */
export async function markWindow(
	tabs: Tabs,
	owner: WindowOwner,
	{ server, code }: { server: string; code: string },
): Promise<number | undefined> {
	const open = (await tabs(owner, { action: "list" })).filter(
		({ url }) => !windowMarker.read(url),
	);
	if (open.length === 0) return undefined;
	const active = open.findIndex((tab) => tab.active);
	const to = windowMarker.url(server, {
		code,
		owner,
		front: Math.max(0, active),
	});
	const [tab] = await tabs(owner, { action: "open", to });
	if (tab) await untilLoaded(tabs, owner, code);
	return tab?.id;
}
