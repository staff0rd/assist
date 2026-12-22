import type { browserApi } from "../browserLink/browserApi";
import { allowedDomains } from "./allowedDomains";
import { grantDecision } from "./grantDecision";
import { siteGrantDates } from "./siteGrantDates";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function tabGrantDecision(
	api: Api,
	url: string | undefined,
): Promise<ReturnType<typeof grantDecision>> {
	const [all, dates] = await Promise.all([
		api.permissions?.getAll().catch(() => undefined),
		siteGrantDates(),
	]);
	return grantDecision(
		url,
		allowedDomains(all?.origins ?? [], Object.keys(dates)),
	);
}
