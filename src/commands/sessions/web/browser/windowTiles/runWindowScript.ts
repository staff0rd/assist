import { execFile } from "node:child_process";
import { promisify } from "node:util";

const SCRIPT_TIMEOUT_MS = 6_000;

export async function runWindowScript(
	script: string,
	timeout = SCRIPT_TIMEOUT_MS,
): Promise<string> {
	const { stdout } = await promisify(execFile)(
		"powershell.exe",
		[
			"-NoProfile",
			"-NonInteractive",
			"-EncodedCommand",
			Buffer.from(script, "utf16le").toString("base64"),
		],
		{ timeout, windowsHide: true },
	);
	return stdout.trim();
}
