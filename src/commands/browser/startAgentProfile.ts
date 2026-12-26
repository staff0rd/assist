import { detectPlatform } from "../../lib/detectPlatform";
import {
	AGENT_CLAIM_PAGE,
	AGENT_CLAIMS_PATH,
} from "../extension/browserLink/types";
import { createFirefoxProfile } from "../extension/firefox/createFirefoxProfile";
import { firefoxExists } from "../extension/firefox/firefoxExists";
import { resolveFirefoxPath } from "../extension/firefox/resolveFirefoxPath";
import { startFirefox } from "../extension/firefox/startFirefox";
import { allowAgentPopups } from "./allowAgentPopups";
import { askWebServer } from "./askWebServer";

/** Starts the agent profile on a page that tells its extension whose browser it is. If the profile is already running, the page opens there. Resolves to the profile's folder, if popups could be allowed in it. */
export async function startAgentProfile(
	server: string,
	{ agentProfile, firefoxPath }: { agentProfile: string; firefoxPath?: string },
): Promise<string | undefined> {
	const platform = detectPlatform();
	const path = resolveFirefoxPath(platform, firefoxPath);
	if (!firefoxExists(platform, path))
		throw new Error(
			`there is no Firefox at ${path}, so nothing was opened. Set the one to use with \`assist config set browser.firefoxPath <path> --node\``,
		);
	const code = await askWebServer<string>(server, AGENT_CLAIMS_PATH, "code", {
		profile: agentProfile,
	});
	if (!(await createFirefoxProfile(platform, path, agentProfile)))
		throw new Error(
			`could not create the Firefox profile ${agentProfile} with ${path}`,
		);
	const profileDir = allowAgentPopups({ agentProfile, firefoxPath });
	const page = new URL(`${AGENT_CLAIM_PAGE}?code=${code}`, server).href;
	if (!(await startFirefox(platform, path, ["-P", agentProfile, page])))
		throw new Error(`could not start Firefox at ${path}`);
	console.log(
		`started the agent profile ${agentProfile} (${path}); waiting for the assist extension to connect`,
	);
	return profileDir;
}
