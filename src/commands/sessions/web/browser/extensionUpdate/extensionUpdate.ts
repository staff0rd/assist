import { loadConfig } from "../../../../../shared/loadConfig";
import { newerPackedVersion } from "../../../../browser/newerPackedVersion";
import { browserLink } from "../browserLink";
import { errorMessage } from "../errorMessage";
import { agentFirefox } from "./agentFirefox";
import { createExtensionUpdate } from "./createExtensionUpdate";
import { liveWindowOwners } from "./liveWindowOwners";
import { updateAttemptFile } from "./updateAttemptFile";

const CHECK_INTERVAL_MS = 5_000;

let update: ReturnType<typeof createExtensionUpdate> | undefined;

/** Keeps the agent profile connected to this web server on the packed extension. */
export const extensionUpdate = {
	start(port: number): void {
		const started = createExtensionUpdate({
			port,
			profile: () => loadConfig().browser.agentProfile,
			agent: browserLink.agent,
			newerPacked: newerPackedVersion,
			owners: () => liveWindowOwners(browserLink.agent.sessions()),
			attempts: updateAttemptFile(),
			firefox: agentFirefox,
		});
		update = started;
		const logged = (work: Promise<void>) =>
			void work.catch((error) =>
				console.log(`extension update: check failed: ${errorMessage(error)}`),
			);
		logged(started.resume());
		setInterval(() => logged(started.tick()), CHECK_INTERVAL_MS).unref();
	},
	describe: async (version: string): Promise<string | undefined> =>
		update?.describe(version),
	failure: (): string | undefined => update?.failure(),
};
