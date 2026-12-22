import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { raiseWindowPs1 } from "./raiseWindowPs1";

const RAISE_TIMEOUT_MS = 4_000;

export async function raiseMarkedWindow(marker: string): Promise<void> {
	const script = Buffer.from(raiseWindowPs1(marker), "utf16le");
	const { stdout } = await promisify(execFile)(
		"powershell.exe",
		[
			"-NoProfile",
			"-NonInteractive",
			"-EncodedCommand",
			script.toString("base64"),
		],
		{ timeout: RAISE_TIMEOUT_MS, windowsHide: true },
	);
	if (stdout.trim() !== "raised")
		throw new Error(stdout.trim() || "PowerShell gave no answer");
}
