import type { browserApi } from "../browserLink/browserApi";
import { isAssistHost } from "../browserLink/isAssistHost";
import { allowedDomains } from "./allowedDomains";
import { grantDecision } from "./grantDecision";
import { recordedSites } from "./recordedSites";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function tabGrantDecision(
	api: Api,
	url: string | undefined,
): Promise<ReturnType<typeof grantDecision>> {
	if (isAssistHost(url)) return { kind: "assist" };
	const all = await api.permissions?.getAll().catch(() => undefined);
	const sites = await recordedSites(all?.origins);
	return grantDecision(
		url,
		allowedDomains(all?.origins ?? [], Object.keys(sites)),
	);
}
