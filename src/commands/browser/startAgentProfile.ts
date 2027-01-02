import {
	START_AGENT_FIREFOX_PATH,
	type StartedFirefox,
} from "../extension/browserLink/types";
import { askWebServer } from "./askWebServer";
import { warnOfPopups } from "./warnOfPopups";

// why: longer than the web server gives PowerShell to create the profile and then start Firefox
const START_TIMEOUT_MS = 60_000;

/** Has the web server start the agent profile, as a sandboxed command can't start Windows programs from WSL. Resolves to the profile's folder, if popups could be allowed in it. */
export async function startAgentProfile(
	server: string,
	agentProfile: string,
): Promise<string | undefined> {
	const { path, profileDir, popupWarning } = await askWebServer<StartedFirefox>(
		server,
		START_AGENT_FIREFOX_PATH,
		"started",
		{ body: { profile: agentProfile }, timeoutMs: START_TIMEOUT_MS },
	);
	warnOfPopups(popupWarning);
	console.log(
		`started the agent profile ${agentProfile} (${path}); waiting for the assist extension to connect`,
	);
	return profileDir;
}
