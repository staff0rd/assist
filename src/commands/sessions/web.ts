import chalk from "chalk";
import { isGitRepo } from "../../shared/getInstallDir";
import { reExecOnDeclaredNode } from "../../shared/nodeRuntime/reExecOnDeclaredNode";
import { sweepStagedAttachments } from "../../shared/sweepStagedAttachments";
import { recordWebServer } from "../../shared/webServers/recordWebServer";
import { ensureDaemonRunning } from "./daemon/ensureDaemonRunning";
import { startTailscaleServe } from "./nodes/startTailscaleServe";
import { attachSessionSocket } from "./web/attachSessionSocket";
import { handleRequest } from "./web/handleRequest";
import { extensionUpdate } from "./web/browser/extensionUpdate/extensionUpdate";
import { startCpuSampler } from "./web/cpu/startCpuSampler";
import type { RelayContext } from "./web/handleSocket";
import { installRestartMenu } from "./web/restartMenu/installRestartMenu";
import { streamDaemonLogs } from "./web/streamDaemonLogs";
import { startAutoRestart } from "./web/updates/autoRestart/startAutoRestart";
import { webStartCommit } from "./web/updates/webStartCommit";
import { repoEntryCwd } from "./repoEntryCwd";
import { startWebServer } from "../../shared/startWebServer";

export async function web(options: {
	port: string;
	initialPath?: string;
	open?: boolean;
}): Promise<void> {
	reExecOnDeclaredNode({
		log: (message) => console.error(chalk.yellow(message)),
	});
	webStartCommit.capture();
	const port = Number.parseInt(options.port, 10);
	const server = startWebServer(
		"Assist",
		port,
		handleRequest,
		options.initialPath,
		options.open !== false,
	);
	server.once("listening", () => recordWebServer(port));
	const serverCwd = process.cwd();
	const ctx: RelayContext = {
		serverCwd,
		repoCwd: isGitRepo(serverCwd) ? repoEntryCwd(serverCwd) : undefined,
	};

	attachSessionSocket(server, ctx);
	startCpuSampler(port);
	startAutoRestart(port);
	extensionUpdate.start(port);
	installRestartMenu();
	sweepStagedAttachments();

	// why: keep a dedicated daemon log subscription open so daemonLog output reaches the web server's stdout (assist.log) regardless of whether a browser tab is connected.
	streamDaemonLogs();

	// why: never await the daemon before binding — on WSL login the spawn can stall behind an interactive shell-init step (ssh-key passphrase prompt) and a throw here would exit before binding, needing a manual restart. Warming it in the background lets each WS connection ensure it lazily (handleSocket) while the browser auto-reconnects once it is up.
	void ensureDaemonRunning("web server start").catch((error) => {
		console.error(
			chalk.yellow(
				`sessions daemon not ready yet, will retry on connection: ${
					error instanceof Error ? error.message : String(error)
				}`,
			),
		);
	});

	startTailscaleServe(port);
}
