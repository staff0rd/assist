import { type ChildProcessWithoutNullStreams, spawn } from "node:child_process";
import { harnesses } from "../../shared/harnesses";

function spawnThroughCmdShim(
	commandLine: string,
	env: NodeJS.ProcessEnv,
): ChildProcessWithoutNullStreams {
	return spawn(commandLine, {
		env,
		stdio: ["pipe", "pipe", "pipe"],
		shell: true,
		windowsHide: true,
	});
}

export function spawnCodexAppServer(
	homeDir: string,
): ChildProcessWithoutNullStreams {
	const { command } = harnesses.codex;
	const env = { ...process.env, CODEX_HOME: homeDir };
	if (process.platform === "win32")
		return spawnThroughCmdShim(`${command} app-server`, env);
	return spawn(command, ["app-server"], {
		env,
		stdio: ["pipe", "pipe", "pipe"],
	});
}
