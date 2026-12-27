import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { CollectionStopError } from "./CollectionStopError";

const run = promisify(execFile);

/** Saves the exact bytes i.redd.it returns for an image to `path`. */
export async function downloadOriginal(
	url: string,
	path: string,
): Promise<void> {
	const { protocol, host } = new URL(url);
	if (protocol !== "https:" || host !== "i.redd.it")
		throw new Error(`refusing to download from outside i.redd.it: ${url}`);
	const { stdout } = await run(
		"curl",
		[
			// why: must come first; a .curlrc could turn on redirects or add headers
			"-q",
			"--silent",
			"--show-error",
			"--globoff",
			"--proto",
			"=https",
			"--max-redirs",
			"0",
			"--max-time",
			"60",
			"--output",
			path,
			"--write-out",
			"%{http_code} %{content_type}",
			"--url",
			url,
		],
		{ windowsHide: true },
	).catch((error: Error & { stderr?: string }) => {
		throw new CollectionStopError(
			"unavailable",
			`curl could not download an image: ${error.stderr?.trim() || error.message}`,
			url,
		);
	});
	const [status, type = ""] = stdout.trim().split(" ");
	if (status !== "200")
		throw new CollectionStopError(
			"blocked",
			`i.redd.it answered with HTTP ${status}`,
			url,
		);
	if (!type.startsWith("image/"))
		throw new CollectionStopError(
			"blocked",
			`i.redd.it returned ${type || "an unnamed type"} instead of an image`,
			url,
		);
}
