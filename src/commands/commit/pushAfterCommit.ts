import type { AssistConfig } from "../../shared/types";
import { landTree } from "../backlog/phaseRun/landTree";
import { pushCommit } from "./pushCommit";

/** Push a fresh commit when `commit.push` is on, except in a parallel phase session, whose commits reach the remote only through `assist backlog land`. */
export function pushAfterCommit(config: AssistConfig): void {
	if (!config.commit?.push) return;
	if (landTree()) {
		console.log(
			"Not pushed: this parallel phase lands its commits with `assist backlog land`",
		);
		return;
	}
	pushCommit(config.worktree?.trunk === true);
	console.log("Pushed to remote");
}
