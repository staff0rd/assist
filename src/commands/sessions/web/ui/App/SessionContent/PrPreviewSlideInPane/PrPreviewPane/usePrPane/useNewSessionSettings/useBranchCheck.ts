import { useEffect, useState } from "react";
import type { NewSessionBranch } from "../../../../../../../../shared/newSessionDetailsSchema";
import type { PreviewStartTarget } from "../../../../../../../../shared/PreviewDecision";
import { fetchBranchStart } from "./useBranchCheck/fetchBranchStart";

export type BranchCheck =
	| { kind: "checking"; node: string }
	| { kind: "refused"; node: string; reason: string }
	| { kind: "resolved"; branch: NewSessionBranch };

type Answer = {
	picked: PreviewStartTarget | undefined;
	cwd: string;
	check: BranchCheck;
};

/**
 * Asks the node a session will start on where the named branch starts there; undefined on the asking session's node, which the preview already describes.
 * `picked` is a new object on every pick, so picking the same node again asks it again.
 */
export function useBranchCheck(
	branch: string | undefined,
	startOn: PreviewStartTarget | undefined,
	picked: PreviewStartTarget | undefined,
): BranchCheck | undefined {
	const [answer, setAnswer] = useState<Answer>();
	const { node, cwd } = startOn ?? {};

	useEffect(() => {
		if (!branch || !node || !cwd) return;
		const controller = new AbortController();
		fetchBranchStart({ branch, node, cwd }, controller.signal).then((check) => {
			if (!controller.signal.aborted) setAnswer({ picked, cwd, check });
		});
		return () => controller.abort();
	}, [branch, node, cwd, picked]);

	if (!branch || !node) return undefined;
	return answer?.picked === picked && answer?.cwd === cwd
		? answer?.check
		: { kind: "checking", node };
}
