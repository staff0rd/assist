import { detectPlatform } from "../../../lib/detectPlatform";
import { loadConfig } from "../../../shared/loadConfig";
import { createOpRunner } from "./createOpRunner";
import { listLoginItems } from "./listLoginItems";
import { pickLoginItem } from "./pickLoginItem";
import { readLogin } from "./readLogin";

/** Reads `item`, or else the Login item whose website is on `host`, from 1Password. */
export async function loginFor(host: string, item?: string) {
	const op = createOpRunner({
		platform: detectPlatform(),
		configured: loadConfig().browser.opPath,
	});
	const id = item ?? pickLoginItem(await listLoginItems(op), host).id;
	return readLogin(op, id);
}
