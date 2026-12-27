import {
	createServer,
	type IncomingMessage,
	type ServerResponse,
} from "node:http";
import chalk from "chalk";
import { openBrowser } from "../lib/openBrowser";
import { runHandler } from "./runHandler";

/** Where a server listens, and the host its printed link names. */
export type ListenTarget = { address: string; linkHost: string };

export const LOCALHOST: ListenTarget = {
	address: "127.0.0.1",
	linkHost: "localhost",
};

function buildUrl(host: string, port: number, initialPath?: string): string {
	const base = `http://${host}:${port}`;
	return initialPath ? `${base}${initialPath}` : base;
}

export function startWebServer(
	label: string,
	port: number,
	handler: (
		req: IncomingMessage,
		res: ServerResponse,
		port: number,
	) => Promise<void>,
	initialPath?: string,
	open = true,
	{ address, linkHost }: ListenTarget = LOCALHOST,
): ReturnType<typeof createServer> {
	const url = buildUrl(linkHost, port, initialPath);
	const server = createServer((req, res) => {
		runHandler(handler, req, res, port);
	});
	server.listen(port, address, () => {
		console.log(chalk.green(`${label}: ${url}`));
		console.log(chalk.dim("Press Ctrl+C to stop"));
		if (open) {
			openBrowser(url);
		}
	});
	return server;
}
