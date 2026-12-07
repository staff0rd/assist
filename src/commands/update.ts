import { execSync } from "node:child_process";
import * as path from "node:path";
import { getInstallDir, isGitRepo } from "../shared/getInstallDir";
import { installDirEnv } from "./installDirEnv";
import { migrateAfterUpdate } from "./migrateAfterUpdate";
import { packExtensionAfterUpdate } from "./packExtensionAfterUpdate";
import { restartDaemonAfterUpdate } from "./restartDaemonAfterUpdate";

function isGlobalNpmInstall(dir: string): boolean {
	try {
		const resolved = path.resolve(dir);
		// Check if installed inside a node_modules directory (covers fnm, nvm, etc.)
		if (resolved.split(path.sep).includes("node_modules")) {
			return true;
		}
		const globalPrefix = execSync("npm prefix -g", { stdio: "pipe" })
			.toString()
			.trim();
		return resolved
			.toLowerCase()
			.startsWith(path.resolve(globalPrefix).toLowerCase());
	} catch {
		return false;
	}
}

export async function update(): Promise<void> {
	const installDir = getInstallDir();
	console.log(`Assist is installed at: ${installDir}`);

	if (isGitRepo(installDir)) {
		console.log("Detected git repo installation, pulling latest...");
		execSync("git pull", { cwd: installDir, stdio: "inherit" });
		const env = installDirEnv(installDir);

		console.log("Installing dependencies...");
		execSync("pnpm install --frozen-lockfile", {
			cwd: installDir,
			env,
			stdio: "inherit",
		});

		console.log("Building...");
		execSync("npm run build", { cwd: installDir, env, stdio: "inherit" });
		migrateAfterUpdate();
		packExtensionAfterUpdate();

		console.log("Syncing commands...");
		execSync("assist sync", { env, stdio: "inherit" });
	} else if (isGlobalNpmInstall(installDir)) {
		console.log("Detected global npm installation, updating...");
		execSync("npm i -g @staff0rd/assist@latest", { stdio: "inherit" });
		migrateAfterUpdate();
		packExtensionAfterUpdate();

		console.log("Syncing commands...");
		execSync("assist sync", { stdio: "inherit" });
	} else {
		console.error(
			"Could not determine installation method. Expected a git repo or global npm install.",
		);
		process.exit(1);
	}

	await restartDaemonAfterUpdate();
}
