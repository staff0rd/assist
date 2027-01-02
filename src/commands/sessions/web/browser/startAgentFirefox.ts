import { detectPlatform } from "../../../../lib/detectPlatform";
import { firefoxProfileName } from "../../../../shared/firefoxProfileName";
import { loadConfig } from "../../../../shared/loadConfig";
import { respondJson } from "../../../../shared/web";
import { allowAgentPopups } from "../../../browser/allowAgentPopups";
import {
	AGENT_CLAIM_PAGE,
	type StartedFirefox,
} from "../../../extension/browserLink/types";
import { createFirefoxProfile } from "../../../extension/firefox/createFirefoxProfile";
import { firefoxExists } from "../../../extension/firefox/firefoxExists";
import { resolveFirefoxPath } from "../../../extension/firefox/resolveFirefoxPath";
import { startFirefox } from "../../../extension/firefox/startFirefox";
import { browserLink } from "./browserLink";
import { cliOnly } from "./cliOnly";
import { errorMessage } from "./errorMessage";

/** Starts the agent profile on a page that tells its extension whose browser it is. If the profile is already running, the page opens there. */
async function start(
	agentProfile: string,
	port: number | undefined,
): Promise<StartedFirefox> {
	const platform = detectPlatform();
	const { firefoxPath } = loadConfig().browser;
	const path = resolveFirefoxPath(platform, firefoxPath);
	if (!firefoxExists(platform, path))
		throw new Error(
			`there is no Firefox at ${path}, so nothing was opened. Set the one to use with \`assist config set browser.firefoxPath <path> --node\``,
		);
	const notCreated = await createFirefoxProfile(platform, path, agentProfile);
	if (notCreated)
		throw new Error(
			`could not create the Firefox profile ${agentProfile} with ${path}: ${notCreated}`,
		);
	const popups = allowAgentPopups({ agentProfile, firefoxPath });
	const code = browserLink.issueAgentClaim(agentProfile);
	const page = `http://localhost:${port}${AGENT_CLAIM_PAGE}?code=${code}`;
	const notStarted = await startFirefox(platform, path, [
		"-P",
		agentProfile,
		page,
	]);
	if (notStarted)
		throw new Error(`could not start Firefox at ${path}: ${notStarted}`);
	return { path, ...popups };
}

/** Starts the agent profile for a command whose sandbox may stop it from starting programs itself. */
export const startAgentFirefox = cliOnly(async (body, req, res) => {
	const profile = firefoxProfileName.safeParse(
		(body as { profile?: unknown } | undefined)?.profile,
	);
	if (!profile.success)
		return respondJson(res, 400, { error: "Invalid agent profile" });
	try {
		const started = await start(profile.data, req.socket.localPort);
		respondJson(res, 200, { started });
	} catch (error) {
		respondJson(res, 500, { error: errorMessage(error) });
	}
});
