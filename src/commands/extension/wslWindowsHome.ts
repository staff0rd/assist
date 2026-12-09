import { execFileSync } from "node:child_process";

let cached: string | null | undefined;

function resolve(): string | null {
	try {
		const profile = execFileSync("cmd.exe", ["/c", "echo %USERPROFILE%"], {
			encoding: "utf8",
			stdio: ["ignore", "pipe", "ignore"],
			cwd: "/mnt/c",
		}).trim();
		if (!profile || profile.includes("%")) return null;
		return execFileSync("wslpath", ["-u", profile], {
			encoding: "utf8",
			stdio: ["ignore", "pipe", "ignore"],
		}).trim();
	} catch {
		return null;
	}
}

export function wslWindowsHome(): string | undefined {
	if (cached === undefined) cached = resolve();
	return cached ?? undefined;
}
