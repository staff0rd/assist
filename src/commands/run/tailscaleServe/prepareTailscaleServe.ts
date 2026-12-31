import chalk from "chalk";
import { detectPlatform } from "../../../lib/detectPlatform";
import type { RunConfig } from "../../../shared/types";
import { ensureRunServe } from "./ensureRunServe";
import { reportTailscaleUrl } from "./reportTailscaleUrl";
import { requireDistinctPorts } from "./requireDistinctPorts";
import { ServeRefusalError } from "./ServeRefusalError";

export async function prepareTailscaleServe(
	{
		name,
		port: listenPort,
		protocol = "http",
		path = "",
		tailscale,
	}: RunConfig,
	sessionId?: string,
): Promise<void> {
	if (!tailscale) return;
	const suffix = path && !path.startsWith("/") ? `/${path}` : path;
	try {
		const port = requireDistinctPorts(listenPort, tailscale.port);
		if (detectPlatform() !== "wsl") return;
		const result = await ensureRunServe({
			port,
			tailscalePort: tailscale.port,
			protocol,
		});
		if ("url" in result) {
			console.log(
				chalk.dim(
					`Tailscale link: ${result.url}${suffix}, served from port ${port}`,
				),
			);
			if (sessionId) await reportTailscaleUrl(sessionId, result.url);
			return;
		}
		const reason = result.unavailable.replace(/\.$/, "");
		console.error(chalk.yellow(`No Tailscale link: ${reason}.`));
		console.error(
			chalk.dim(`Open ${protocol}://localhost:${port}${suffix} instead.`),
		);
	} catch (error) {
		if (!(error instanceof ServeRefusalError)) throw error;
		console.error(chalk.red(`${name}: ${error.message}`));
		for (const line of error.fix) console.error(line);
		process.exit(1);
	}
}
