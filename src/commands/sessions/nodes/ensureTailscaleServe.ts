import { loadConfig } from "../../../shared/loadConfig";
import { planServe, type TailscaleServeConfig } from "./planServe";
import { type TailscaleStatus, tailscaleStatus } from "./tailscaleStatus";
import { readServeConfig } from "./readServeConfig";
import { runningStatus } from "./runningStatus";
import { runTailscale } from "./runTailscale";
import { tailnetHttpsPort } from "./tailnetHttpsPort";
import { writeServeEntry } from "./writeServeEntry";

type ServeDeps = {
	enabled: () => boolean;
	status: () => Promise<TailscaleStatus>;
	serveStatus: () => Promise<TailscaleServeConfig>;
	serve: (args: string[]) => Promise<void>;
	sleep: (ms: number) => Promise<void>;
	httpsPort: (port: number) => number;
};
const defaultDeps: ServeDeps = {
	enabled: () => loadConfig().sessions?.tailscaleServe !== false,
	status: tailscaleStatus,
	serveStatus: readServeConfig,
	serve: async (args) => {
		await runTailscale(args);
	},
	sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
	httpsPort: tailnetHttpsPort,
};

export async function ensureTailscaleServe(
	port: number,
	deps: Partial<ServeDeps> = {},
): Promise<string> {
	const { enabled, status, serveStatus, serve, sleep, httpsPort } = {
		...defaultDeps,
		...deps,
	};
	if (!enabled()) return "skipped, sessions.tailscaleServe is false";
	const current = await runningStatus(status);
	if (typeof current === "string") return current;
	const { wrote, outcome: plan } = await writeServeEntry(
		async () => {
			const outcome = planServe(
				current,
				await serveStatus(),
				port,
				httpsPort(port),
			);
			return {
				args: outcome.alreadyServing ? undefined : outcome.args,
				outcome,
			};
		},
		{ serve, sleep },
	);
	return wrote
		? `serving ${plan.target} at ${plan.url}`
		: `${plan.url} already serves ${plan.target}`;
}
