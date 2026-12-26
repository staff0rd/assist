import { spawn } from "node:child_process";
import { handBackFocusJxa } from "./handBackFocusJxa";

const READY_TIMEOUT_MS = 4_000;

/** Resolves once a watcher is ready to return keyboard focus to the app in use, after which Firefox may bring its window forward. */
export function handBackFocus(
	start: typeof spawn = spawn,
	timeoutMs = READY_TIMEOUT_MS,
): Promise<void> {
	return new Promise((resolve, reject) => {
		const watcher = start("osascript", [
			"-l",
			"JavaScript",
			"-e",
			handBackFocusJxa,
		]);
		let errors = "";
		const timer = setTimeout(() => {
			watcher.kill();
			reject(new Error("osascript gave no answer"));
		}, timeoutMs);
		watcher.stderr.on("data", (data) => {
			errors += String(data);
		});
		watcher.stdout.on("data", (data) => {
			if (!String(data).includes("ready")) return;
			clearTimeout(timer);
			resolve();
		});
		watcher.on("error", (error) => {
			clearTimeout(timer);
			reject(error);
		});
		watcher.on("close", () => {
			clearTimeout(timer);
			reject(new Error(errors.trim() || "osascript ended early"));
		});
	});
}
