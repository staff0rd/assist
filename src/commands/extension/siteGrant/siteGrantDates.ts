import { extensionStorage } from "../sendToAssist/extensionStorage";
import { SITE_GRANTS_KEY } from "./types";

export async function siteGrantDates(): Promise<Record<string, number>> {
	const stored = await extensionStorage()
		?.get(SITE_GRANTS_KEY)
		.catch(() => undefined);
	const dates = stored?.[SITE_GRANTS_KEY];
	return dates && typeof dates === "object"
		? (dates as Record<string, number>)
		: {};
}

export async function setSiteGrantDate(
	domain: string,
	time: number | undefined,
): Promise<void> {
	const dates = await siteGrantDates();
	if (time === undefined) delete dates[domain];
	else dates[domain] = time;
	await extensionStorage()?.set({ [SITE_GRANTS_KEY]: dates });
}
