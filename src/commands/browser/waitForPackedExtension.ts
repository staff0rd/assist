import chalk from "chalk";
import type { ConnectedBrowser } from "./browserConnection";
import { newerPackedVersion } from "./newerPackedVersion";
import { waitForBrowser } from "./waitForBrowser";

const INSTALL_TIMEOUT_MS = 30_000;

/** Firefox connects with the extension it already had, then installs a newer packed build a few seconds later. Waits for that one, and only warns when it does not arrive. */
export async function waitForPackedExtension(
	server: string,
	agentProfile: string,
	{ version }: ConnectedBrowser,
): Promise<void> {
	const packed = await newerPackedVersion(version);
	if (!packed) return;
	console.log(
		`connected with extension v${version}; waiting for Firefox to install v${packed}`,
	);
	if (await waitForBrowser(server, agentProfile, INSTALL_TIMEOUT_MS, packed))
		return;
	console.log(
		chalk.yellow(
			`extension not updated: v${packed} did not connect within ${INSTALL_TIMEOUT_MS / 1000}s of the agent profile ${agentProfile} connecting with v${version}. If that Firefox was already running, it installs the new version when it is next restarted. Otherwise check that its policy installs the packed build; \`assist extension firefox setup\` writes it`,
		),
	);
}
