import { SERVER_URL_KEY } from "../sendToAssist/assistServerUrl";
import { adoptClaimServer } from "./adoptClaimServer";
import { browserApi } from "./browserApi";
import { BROWSER_LINK_ALARM } from "./types";
import { buildLinkHello } from "./buildLinkHello";
import { createAgentRole } from "./createAgentRole";
import { createLinkSocket } from "./createLinkSocket";
import { watchAgentClaims } from "./watchAgentClaims";
import { watchBrowserActivity } from "./watchBrowserActivity";
import { storeActiveAt } from "./storeActiveAt";
import { storedActiveAt } from "./storedActiveAt";

export function connectBrowserLink(): void {
	const api = browserApi();
	if (!api) return;
	const role = createAgentRole();
	let lastActiveAt: number | undefined;

	const link = createLinkSocket(async () => {
		lastActiveAt ??= await storedActiveAt();
		return buildLinkHello(api, () => lastActiveAt, role);
	}, role.remember);

	function markActive(): void {
		lastActiveAt = Date.now();
		storeActiveAt(lastActiveAt);
		link.send({ type: "active" });
		link.ensure();
	}

	api.alarms?.create(BROWSER_LINK_ALARM, { periodInMinutes: 0.5 });
	api.alarms?.onAlarm.addListener((alarm) => {
		if (alarm.name === BROWSER_LINK_ALARM) link.ensure();
	});
	watchBrowserActivity(api, markActive);
	api.windows?.onRemoved?.addListener(() =>
		link.send({ type: "window-closed" }),
	);
	watchAgentClaims(api, (code, pageUrl) => {
		role.claimWith(code);
		void adoptClaimServer(pageUrl);
		link.introduce();
		link.ensure();
	});
	api.runtime.onUpdateAvailable?.addListener(() => api.runtime.reload?.());
	api.storage?.onChanged.addListener((changes) => {
		if (!(SERVER_URL_KEY in changes)) return;
		link.close();
		link.ensure();
	});
	link.ensure();
}
