import { spawn } from "node:child_process";
import { daemonLog } from "../daemonLog";
import { dirtyTreePaths } from "./dirtyTreePaths";
import type { InstallProgress } from "./InstallProgress";
import { installInvocation } from "./installInvocation";
import type { InstallOutcome } from "./SeedOutcome";
import { resolveInstallNode } from "./resolveInstallNode";
import { restoreInstallDirtied } from "./restoreInstallDirtied";
import { trackInstall } from "./stopInstall";
import { streamInstallOutput } from "./streamInstallOutput";
import { watchInstall } from "./watchInstall";

export function spawnInstall(
	worktreePath: string,
	cwd: string,
	command: string,
	where: string,
	onDone: (outcome: InstallOutcome) => void,
	onOutput: InstallProgress["output"] = () => {},
): void {
	daemonLog(`worktree ${worktreePath} installing deps${where}: ${command}`);
	const node = resolveInstallNode(cwd, worktreePath);
	if (!node.ok) {
		daemonLog(
			`worktree ${worktreePath} install${where} not run: ${node.error}`,
		);
		onDone({ ok: false, stopped: false, reason: node.error, output: "" });
		return;
	}
	daemonLog(
		`worktree ${worktreePath} install${where} runs on ${node.description}`,
	);
	const before = dirtyTreePaths(worktreePath)?.map(({ path }) => path);
	const child = spawn(...installInvocation(cwd, command, node.binDir));
	trackInstall(worktreePath, child);
	streamInstallOutput(worktreePath, where, child, onOutput);
	watchInstall(worktreePath, child, command, where, (outcome) => {
		if (before && (outcome.ok || !outcome.stopped))
			restoreInstallDirtied(worktreePath, where, before);
		onDone(outcome);
	});
}
