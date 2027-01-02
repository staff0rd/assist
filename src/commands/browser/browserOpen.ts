import chalk from "chalk";
import { loadConfig } from "../../shared/loadConfig";
import { allowAgentPopups } from "./allowAgentPopups";
import { browserConnection } from "./browserConnection";
import { browserStatus } from "./browserStatus";
import { reportPopupRestart } from "./reportPopupRestart";
import { startAgentProfile } from "./startAgentProfile";
import { waitForBrowser } from "./waitForBrowser";
import { waitForPackedExtension } from "./waitForPackedExtension";
import { warnOfPopups } from "./warnOfPopups";

// why: a new profile also installs the extension on its first start
const CONNECT_TIMEOUT_MS = 60_000;
const SAVE_SETTINGS_MS = 3_000;

async function openAndWait(server: string): Promise<void> {
	const { browser } = loadConfig();
	const { agentProfile } = browser;
	const connection = await browserConnection(server, agentProfile);
	if (connection.state !== "none") {
		console.log(
			`the agent profile ${agentProfile} is already connected; nothing was opened`,
		);
		const { profileDir, popupWarning } = allowAgentPopups(browser);
		warnOfPopups(popupWarning);
		if (profileDir) await reportPopupRestart(profileDir, agentProfile, 0);
		return;
	}
	const profileDir = await startAgentProfile(server, agentProfile);
	const connected = await waitForBrowser(
		server,
		agentProfile,
		CONNECT_TIMEOUT_MS,
	);
	if (!connected)
		throw new Error(
			`the agent profile ${agentProfile} did not connect to ${server} within ${CONNECT_TIMEOUT_MS / 1000}s; check that the assist extension is installed, enabled and up to date in that profile; \`assist extension firefox setup\` writes the policy that installs it`,
		);
	await waitForPackedExtension(server, agentProfile, connected);
	if (profileDir)
		await reportPopupRestart(profileDir, agentProfile, SAVE_SETTINGS_MS);
}

export async function browserOpen({
	server,
}: {
	server: string;
}): Promise<void> {
	try {
		await openAndWait(server);
	} catch (error) {
		console.error(
			chalk.red(
				`Error: ${error instanceof Error ? error.message : String(error)}`,
			),
		);
		process.exitCode = 1;
		return;
	}
	await browserStatus({ server });
}
