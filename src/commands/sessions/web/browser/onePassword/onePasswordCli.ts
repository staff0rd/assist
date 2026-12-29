import { detectPlatform } from "../../../../../lib/detectPlatform";
import { loadConfig } from "../../../../../shared/loadConfig";
import {
	createOpRunner,
	type OpRunner,
} from "../../../../browser/signin/createOpRunner";

/** The 1Password CLI of the computer this web server runs on. Throws when there is none. */
export const onePasswordCli = (timeoutMs: number): OpRunner =>
	createOpRunner({
		platform: detectPlatform(),
		configured: loadConfig().browser.opPath,
		timeoutMs,
	});
