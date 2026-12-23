import { SERVER_URL_KEY } from "../sendToAssist/assistServerUrl";
import { browserApi } from "./browserApi";
import { BROWSER_LINK_ALARM } from "./types";
import { buildLinkHello } from "./buildLinkHello";
import { createLinkSocket } from "./createLinkSocket";
import { watchBrowserActivity } from "./watchBrowserActivity";
import { storeActiveAt } from "./storeActiveAt";
import { storedActiveAt } from "./storedActiveAt";

let lastActiveAt: number | undefined;

const link = createLinkSocket(async () => {
	lastActiveAt ??= await storedActiveAt();
	return buildLinkHello(browserApi(), () => lastActiveAt);
});

function markActive(): void {
	lastActiveAt = Date.now();
	storeActiveAt(lastActiveAt);
	link.send({ type: "active" });
	link.ensure();
}

export function connectBrowserLink(): void {
	const api = browserApi();
	if (!api) return;
	api.alarms?.create(BROWSER_LINK_ALARM, { periodInMinutes: 0.5 });
	api.alarms?.onAlarm.addListener((alarm) => {
		if (alarm.name === BROWSER_LINK_ALARM) link.ensure();
	});
	watchBrowserActivity(api, markActive);
	api.runtime.onUpdateAvailable?.addListener(() => api.runtime.reload?.());
	api.storage?.onChanged.addListener((changes) => {
		if (SERVER_URL_KEY in changes) link.close();
	});
	link.ensure();
}
