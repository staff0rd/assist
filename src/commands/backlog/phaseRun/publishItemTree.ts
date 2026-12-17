import chalk from "chalk";
import { loadConfig } from "../../../shared/loadConfig";
import { appendDaemonLog } from "../../sessions/daemon/appendDaemonLog";
import { phaseGit } from "./phaseGit";
import { phaseUpstream } from "./phaseUpstream";

function warnUnpushed(itemTree: string, what: string, publish: string): void {
	const message = `${what} not pushed. Publish them with: ${publish}`;
	console.log(chalk.yellow(message));
	appendDaemonLog(`backlog run: item tree ${itemTree}: ${message}`);
}

function aheadOfRemotes(itemTree: string): number {
	if (!phaseGit(["remote"], itemTree).out) return 0;
	return Number(
		phaseGit(["rev-list", "--count", "HEAD", "--not", "--remotes"], itemTree)
			.out,
	);
}

/** With `commit.push` on, push the item tree's landed commits to its upstream once a run's phases are done, or say they are unpushed and how to publish them. */
export function publishItemTree(itemTree: string): void {
	if (!loadConfig().commit?.push) return;
	const upstream = phaseUpstream(itemTree);
	if (!upstream) {
		const local = aheadOfRemotes(itemTree);
		if (local > 0)
			warnUnpushed(
				itemTree,
				`${local} commit(s) on the item tree track no remote branch and were`,
				`git -C ${itemTree} push -u origin HEAD`,
			);
		return;
	}
	const ahead = Number(
		phaseGit(["rev-list", "--count", `${upstream.ref}..HEAD`], itemTree).out,
	);
	if (!(ahead > 0)) return;
	const pushed = phaseGit(
		["push", upstream.remote, `HEAD:refs/heads/${upstream.branch}`],
		itemTree,
	).ok;
	if (!pushed)
		return warnUnpushed(
			itemTree,
			`${ahead} commit(s) on the item tree were`,
			`git -C ${itemTree} push ${upstream.remote} HEAD:${upstream.branch}`,
		);
	console.log(chalk.green(`Pushed ${ahead} commit(s) to ${upstream.ref}.`));
	appendDaemonLog(
		`backlog run: pushed ${ahead} commit(s) from ${itemTree} to ${upstream.ref}`,
	);
}
