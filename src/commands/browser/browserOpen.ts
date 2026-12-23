import chalk from "chalk";
import { detectPlatform } from "../../lib/detectPlatform";
import { isFirefoxRunning } from "../extension/firefox/isFirefoxRunning";
import { startFirefox } from "../extension/firefox/startFirefox";
import { browserConnection } from "./browserConnection";
import { browserStatus } from "./browserStatus";
import { waitForBrowser } from "./waitForBrowser";

const CONNECT_TIMEOUT_MS = 30_000;

async function openAndWait(server: string): Promise<void> {
	if ((await browserConnection(server)) !== "none") {
		console.log("a browser is already connected; nothing was opened");
		return;
	}
	const platform = detectPlatform();
	if (await isFirefoxRunning(platform))
		console.log(
			"Firefox is already open; waiting for the assist extension to connect",
		);
	else if (await startFirefox(platform))
		console.log("started Firefox; waiting for the assist extension to connect");
	else throw new Error("could not start Firefox; check that it is installed");
	if (!(await waitForBrowser(server, CONNECT_TIMEOUT_MS)))
		throw new Error(
			`the assist extension did not connect to ${server} within ${CONNECT_TIMEOUT_MS / 1000}s; check that it is installed and enabled in Firefox`,
		);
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
