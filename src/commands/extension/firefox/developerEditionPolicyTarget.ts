import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join, win32 } from "node:path";

const APP_NAME = "Firefox Developer Edition";

export type PolicyTarget = { installDir: string } & (
	| { kind: "file"; path: string }
	| { kind: "registry" }
);

type Locate = {
	platform: string;
	exists?: (path: string) => boolean;
	env?: NodeJS.ProcessEnv;
	home?: string;
};

function macTarget(
	exists: (path: string) => boolean,
	home: string,
): PolicyTarget | undefined {
	const app = [
		join("/Applications", `${APP_NAME}.app`),
		join(home, "Applications", `${APP_NAME}.app`),
	].find(exists);
	if (!app) return undefined;
	return {
		kind: "file",
		installDir: join(app, "Contents", "MacOS"),
		path: join(app, "Contents", "Resources", "distribution", "policies.json"),
	};
}

function windowsTarget(
	exists: (path: string) => boolean,
	env: NodeJS.ProcessEnv,
): PolicyTarget | undefined {
	const installDir = [
		env.ProgramFiles,
		env["ProgramFiles(x86)"],
		env.LOCALAPPDATA,
	]
		.filter((root): root is string => Boolean(root))
		.map((root) => win32.join(root, APP_NAME))
		.find((dir) => exists(win32.join(dir, "firefox.exe")));
	return installDir ? { kind: "registry", installDir } : undefined;
}

export function developerEditionPolicyTarget({
	platform,
	exists = existsSync,
	env = process.env,
	home = homedir(),
}: Locate): PolicyTarget | undefined {
	if (platform === "macos") return macTarget(exists, home);
	if (platform === "windows") return windowsTarget(exists, env);
	return undefined;
}
