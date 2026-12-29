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
		throw new Error(`refusing to download from outside i.redd.it`);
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
	).catch(() => {
		throw new CollectionStopError(
			"download-failed",
			"curl could not download an image",
			url,
		);
	});
	const [status, type = ""] = stdout.trim().split(" ");
	if (status !== "200")
		throw new CollectionStopError(
			/^5\d\d$/.test(status) ? "http-unavailable" : "http-error",
			`i.redd.it answered with HTTP ${/^\d{3}$/.test(status) ? status : "unknown"}`,
			url,
		);
	if (!type.startsWith("image/"))
		throw new CollectionStopError(
			"not-an-image",
			"i.redd.it returned a non-image response",
			url,
		);
}
