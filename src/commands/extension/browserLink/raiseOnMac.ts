import { askFirefox } from "./askFirefox";
import type { browserApi } from "./browserApi";
import { focusReturnReady } from "./focusReturnReady";
import { focusWindow } from "./focusWindow";
import { TILE_TIMEOUT_MS } from "./raiseMarked";

type Api = NonNullable<ReturnType<typeof browserApi>>;

/** On macOS only Firefox can bring its own window forward, and that takes keyboard focus, so it waits until the web server is ready to hand focus back. A window that has just opened is marked for the web server to tile first. */
export async function raiseOnMac(
	api: Api,
	ws: WebSocket,
	{
		id,
		marker,
		windowId,
		opened,
	}: { id: string; marker: string; windowId: number; opened?: boolean },
): Promise<boolean> {
	const update = opened ? api.windows?.update : undefined;
	if (update)
		await askFirefox(update(windowId, { titlePreface: marker })).catch(
			() => undefined,
		);
	const ready = await focusReturnReady(
		ws,
		{ type: "raise", id, windowId, opened },
		opened ? TILE_TIMEOUT_MS : undefined,
	);
	void update?.(windowId, { titlePreface: "" }).catch(() => undefined);
	if (!ready) return false;
	return focusWindow(api, windowId).catch(() => false);
}
