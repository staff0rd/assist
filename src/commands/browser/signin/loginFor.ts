import { detectPlatform } from "../../../lib/detectPlatform";
import { loadConfig } from "../../../shared/loadConfig";
import { createOpRunner } from "./createOpRunner";
import { listLoginItems } from "./listLoginItems";
import { pickLoginItem } from "./pickLoginItem";
import { readLogin } from "./readLogin";
import type { signinPlace } from "./signinPlace";

type Place = Awaited<ReturnType<typeof signinPlace>>;

/** Reads `item`, or else the tab's login, or else the Login item whose website is on the page's host, from 1Password. */
export async function loginFor(
	{ host, embedded, loginItemId }: Place,
	item?: string,
) {
	const op = createOpRunner({
		platform: detectPlatform(),
		configured: loadConfig().browser.opPath,
	});
	// why: an embedded page can be another service's, such as a payment provider, so there the login's item must match its host
	const id =
		item ??
		(embedded ? undefined : loginItemId) ??
		pickLoginItem(await listLoginItems(op), host, loginItemId).id;
	return readLogin(op, id);
}
