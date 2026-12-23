import chalk from "chalk";
import { detectPlatform } from "../../lib/detectPlatform";
import { loadConfig } from "../../shared/loadConfig";
import { firefoxExists } from "../extension/firefox/firefoxExists";
import { isFirefoxRunning } from "../extension/firefox/isFirefoxRunning";
import { resolveFirefoxPath } from "../extension/firefox/resolveFirefoxPath";
import { startFirefox } from "../extension/firefox/startFirefox";
import { browserConnection } from "./browserConnection";
import { browserStatus } from "./browserStatus";
import { waitForBrowser } from "./waitForBrowser";

const CONNECT_TIMEOUT_MS = 30_000;

async function start(platform: string, path: string): Promise<void> {
	if (!firefoxExists(platform, path))
		throw new Error(
			`there is no Firefox at ${path}, so nothing was opened. Set the one to use with \`assist config set browser.firefoxPath <path> --node\``,
		);
	if (!(await startFirefox(platform, path)))
		throw new Error(`could not start Firefox at ${path}`);
	console.log(
		`started Firefox (${path}); waiting for the assist extension to connect`,
	);
}

async function openAndWait(server: string): Promise<void> {
	if ((await browserConnection(server)) !== "none") {
		console.log("a browser is already connected; nothing was opened");
		return;
	}
	const platform = detectPlatform();
	const path = resolveFirefoxPath(platform, loadConfig().browser?.firefoxPath);
	if (await isFirefoxRunning(platform, path))
		console.log(
			`Firefox is already open (${path}); waiting for the assist extension to connect`,
		);
	else await start(platform, path);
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
