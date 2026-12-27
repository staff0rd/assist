import type { browserApi } from "./browserApi";
import { BROWSER_LINK_ALARM } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export function keepLinkOpen(api: Api, ensure: () => void): void {
	api.alarms?.create(BROWSER_LINK_ALARM, { periodInMinutes: 0.5 });
	api.alarms?.onAlarm.addListener((alarm) => {
		if (alarm.name === BROWSER_LINK_ALARM) ensure();
	});
}
