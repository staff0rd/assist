import { daemonLog } from "../daemonLog";
import type { InstallProgress } from "./InstallProgress";
import { installPaths } from "./installPaths";
import { resolveInstallCommand } from "./resolveInstallCommand";
import type { SeedOutcome } from "./SeedOutcome";
import { spawnInstall } from "./spawnInstall";

export function runInstall(
	worktreePath: string,
	install: boolean | string | string[],
	onSeeded: (outcome: SeedOutcome) => void,
	progress: InstallProgress = { installing: () => {}, output: () => {} },
): void {
	const skipInstall = (reason: string): void => {
		daemonLog(`worktree ${worktreePath} install not run: ${reason}`);
		onSeeded({ ok: true });
	};
	if (install === false || (install !== true && install.length === 0)) {
		skipInstall("worktree.install is off");
		return;
	}
	if (Array.isArray(install)) {
		installPaths(worktreePath, install, onSeeded, progress);
		return;
	}
	const command = resolveInstallCommand(worktreePath, install);
	if (!command) {
		skipInstall("no package.json in the worktree");
		return;
	}
	progress.installing();
	spawnInstall(
		worktreePath,
		worktreePath,
		command,
		"",
		(outcome) =>
			onSeeded(
				outcome.ok
					? outcome
					: { ok: false, reason: outcome.reason, output: outcome.output },
			),
		progress.output,
	);
}
