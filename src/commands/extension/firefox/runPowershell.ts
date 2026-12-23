import { execFile } from "node:child_process";
import { promisify } from "node:util";

/** Runs a PowerShell script, rejecting if it fails. */
export async function runPowershell(
	script: string,
	timeout: number,
): Promise<void> {
	await promisify(execFile)(
		"powershell.exe",
		[
			"-NoProfile",
			"-NonInteractive",
			"-Command",
			`$ErrorActionPreference = 'Stop'; ${script}`,
		],
		{ timeout, windowsHide: true },
	);
}
