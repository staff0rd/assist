import { runScript } from "./runScript";

const SCRIPT_TIMEOUT_MS = 6_000;

export const runWindowScript = (
	script: string,
	timeout = SCRIPT_TIMEOUT_MS,
): Promise<string> =>
	runScript(
		"powershell.exe",
		[
			"-NoProfile",
			"-NonInteractive",
			"-EncodedCommand",
			Buffer.from(script, "utf16le").toString("base64"),
		],
		timeout,
	);
