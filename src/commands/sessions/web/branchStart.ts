import type { IncomingMessage, ServerResponse } from "node:http";
import { respondJson } from "../../../shared/web";
import { requestBranchStart } from "../daemon/requestBranchStart";
import { newSessionBranch } from "../shared/newSessionBranch";

/** Where a session on a branch would start in the clone at `cwd` on `node`. A refusal is an answer, not a failed request. */
export async function branchStart(
	req: IncomingMessage,
	res: ServerResponse,
): Promise<void> {
	const { searchParams } = new URL(req.url ?? "/", "http://localhost");
	const [node, cwd, branch] = ["node", "cwd", "branch"].map((key) =>
		searchParams.get(key),
	);
	if (!node || !cwd || !branch) {
		respondJson(res, 400, { error: "node, cwd and branch are required" });
		return;
	}
	try {
		const start = await requestBranchStart(cwd, branch, node);
		respondJson(res, 200, { branch: newSessionBranch(branch, start) });
	} catch (error) {
		const reason = error instanceof Error ? error.message : String(error);
		respondJson(res, 200, { refused: reason });
	}
}
