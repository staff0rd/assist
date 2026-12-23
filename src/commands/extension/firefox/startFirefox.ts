import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";

const LAUNCH_TIMEOUT_MS = 15_000;

const POWERSHELL_ARGS = [
	"-NoProfile",
	"-NonInteractive",
	"-Command",
	"Start-Process firefox",
];

async function runLauncher(command: string, args: string[]): Promise<void> {
	await promisify(execFile)(command, args, {
		timeout: LAUNCH_TIMEOUT_MS,
		windowsHide: true,
	});
}

function spawnDetached(command: string): Promise<void> {
	return new Promise((resolve, reject) => {
		const child = spawn(command, [], { detached: true, stdio: "ignore" });
		child.once("error", reject);
		child.once("spawn", () => {
			child.unref();
			resolve();
		});
	});
}

function launchers(platform: string): (() => Promise<void>)[] {
	switch (platform) {
		case "wsl":
		case "windows":
			// why: Start-Process finds firefox.exe through its App Paths entry, as it isn't on PATH, and fails without the error dialog `start` shows
			return [() => runLauncher("powershell.exe", POWERSHELL_ARGS)];
		case "macos":
			return ["Firefox Developer Edition", "Firefox"].map(
				(app) => () => runLauncher("open", ["-a", app]),
			);
		case "linux":
			return ["firefox-developer-edition", "firefox", "firefox-esr"].map(
				(command) => () => spawnDetached(command),
			);
		default:
			return [];
	}
}

/** Starts Firefox, resolving to whether it could be launched. */
export async function startFirefox(platform: string): Promise<boolean> {
	for (const launch of launchers(platform)) {
		try {
			await launch();
			return true;
		} catch {
			// try the next install
		}
	}
	return false;
}
