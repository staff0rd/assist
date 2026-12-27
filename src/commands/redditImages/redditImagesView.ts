import chalk from "chalk";
import { parsePort } from "../sessions/nodes/parsePort";
import { chooseListenTarget } from "./view/chooseListenTarget";
import { handleViewerRequest } from "./view/handleViewerRequest";
import { LOCALHOST, startWebServer } from "../../shared/startWebServer";

function fail(message: string): void {
	console.error(chalk.red(`Error: ${message}`));
	process.exitCode = 1;
}

export async function redditImagesView(options: {
	port: string;
	open?: boolean;
}): Promise<void> {
	let port: number;
	try {
		port = parsePort("--port", options.port);
	} catch (error) {
		fail((error as Error).message);
		return;
	}
	const { localOnlyReason, alsoLocalhost, ...target } =
		await chooseListenTarget();
	if (localOnlyReason)
		console.error(
			chalk.yellow(`Only this computer can open the page: ${localOnlyReason}`),
		);
	const open = options.open !== false;
	const reportListenError = (address: string, error: NodeJS.ErrnoException) =>
		fail(
			error.code === "EADDRINUSE"
				? `port ${port} is already in use; choose another with --port`
				: `could not listen on ${address}:${port}: ${error.message}`,
		);
	const server = startWebServer(
		"Reddit images",
		port,
		handleViewerRequest,
		undefined,
		open && !alsoLocalhost,
		target,
	);
	server.on("error", (error) => reportListenError(target.address, error));
	if (!alsoLocalhost) return;
	server.on("listening", () => {
		startWebServer(
			"On this computer",
			port,
			handleViewerRequest,
			undefined,
			open,
		).on("error", (error) => {
			server.close();
			reportListenError(LOCALHOST.address, error);
		});
	});
}
