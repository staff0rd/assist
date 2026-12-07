import { execFileSync } from "node:child_process";

type Run = (command: string, args: string[]) => string | undefined;

function run(command: string, args: string[]): string | undefined {
	try {
		return execFileSync(command, args, {
			encoding: "utf8",
			stdio: ["ignore", "pipe", "ignore"],
		});
	} catch {
		return undefined;
	}
}

export function isFirefoxRunning(platform: string, exec: Run = run): boolean {
	if (platform === "windows")
		return /firefox\.exe/i.test(
			exec("tasklist", ["/FI", "IMAGENAME eq firefox.exe", "/NH"]) ?? "",
		);
	return Boolean(exec("pgrep", ["-x", "firefox"])?.trim());
}
