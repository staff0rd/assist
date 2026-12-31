import type { TailscaleServeConfig } from "../../sessions/nodes/planServe";
import { readServeConfig } from "../../sessions/nodes/readServeConfig";
import { runningStatus } from "../../sessions/nodes/runningStatus";
import { runTailscale } from "../../sessions/nodes/runTailscale";
import { tailnetFqdn } from "../../sessions/nodes/tailnetFqdn";
import {
	type TailscaleStatus,
	tailscaleStatus,
} from "../../sessions/nodes/tailscaleStatus";
import { writeServeEntry } from "../../sessions/nodes/writeServeEntry";
import { planRunServe } from "./planRunServe";
import type { RunServeRequest } from "./RunServeRequest";
import { ServeRefusalError } from "./ServeRefusalError";
import { serveFailureReason } from "./serveFailureReason";

type RunServeDeps = {
	status: () => Promise<TailscaleStatus>;
	serveStatus: () => Promise<TailscaleServeConfig>;
	serve: (args: string[]) => Promise<void>;
	sleep: (ms: number) => Promise<void>;
};

const defaultDeps: RunServeDeps = {
	status: tailscaleStatus,
	serveStatus: readServeConfig,
	serve: async (args) => {
		await runTailscale(args);
	},
	sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
};

/** The server's Tailscale address, or why it has none. Throws ServeRefusalError
 * when something else uses the port. */
export async function ensureRunServe(
	request: Omit<RunServeRequest, "fqdn">,
	deps: RunServeDeps = defaultDeps,
): Promise<{ url: string } | { unavailable: string }> {
	try {
		const current = await runningStatus(deps.status);
		if (typeof current === "string")
			return { unavailable: current.replace(/^skipped, /, "") };
		const fqdn = tailnetFqdn(current);
		const { outcome: url } = await writeServeEntry(
			async () => planRunServe({ ...request, fqdn }, await deps.serveStatus()),
			{
				serve: deps.serve,
				sleep: deps.sleep,
				// why: the CLI waits for someone to turn Serve on when the tailnet has
				// it off, so each retry would hold the server up for the full timeout
				retryable: (error) => !(error as { killed?: boolean }).killed,
			},
		);
		return { url };
	} catch (error) {
		if (error instanceof ServeRefusalError) throw error;
		return { unavailable: serveFailureReason(error) };
	}
}
