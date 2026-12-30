import { repoLabel } from "../../../../repoLabel";
import { NewSessionNotice } from "../NewSessionNotice";
import type { DraftTarget } from "./useDraftRepos";

export function CloneNotice({
	target,
	cwd,
	node = "this node",
	pinned,
}: {
	target: DraftTarget;
	cwd: string;
	node: string | undefined;
	pinned: boolean;
}) {
	// why: a pinned node's own error is already shown beside the node
	if (target.kind !== "blocked" || target.reason === "pin") return null;
	const repo = repoLabel(cwd);
	if (target.reason === "looking")
		return (
			<NewSessionNotice tone="waiting">
				{`Looking for ${repo} on ${node}…`}
			</NewSessionNotice>
		);
	return (
		<NewSessionNotice tone="error">
			Can't start: no clone of <b>{repo}</b> was found on <b>{node}</b>. Pick
			another {pinned ? "repo" : "node or repo"}.
		</NewSessionNotice>
	);
}
