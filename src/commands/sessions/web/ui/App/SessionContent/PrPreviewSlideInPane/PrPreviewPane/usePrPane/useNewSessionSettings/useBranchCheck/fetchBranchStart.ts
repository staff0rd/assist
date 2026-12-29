import type { NewSessionBranch } from "../../../../../../../../../shared/newSessionDetailsSchema";
import { BRANCH_START_PATH } from "../../../../../../../../../shared/viaDaemonLinkPaths";
import { apiFetch } from "../../../../../../../apiFetch";
import { failedResponseError } from "../../../../../../../failedResponseError";
import type { BranchCheck } from "../useBranchCheck";

// why: the node fetches from origin before it answers, and the daemon waits up to 100s for it
const TIMEOUT_MS = 105_000;

export async function fetchBranchStart(
	{ branch, node, cwd }: { branch: string; node: string; cwd: string },
	signal: AbortSignal,
): Promise<BranchCheck> {
	const refused = (reason: string): BranchCheck => ({
		kind: "refused",
		node,
		reason,
	});
	try {
		const query = new URLSearchParams({ node, cwd, branch });
		const res = await apiFetch(`${BRANCH_START_PATH}?${query}`, {
			signal,
			timeoutMs: TIMEOUT_MS,
		});
		if (!res.ok)
			return refused((await failedResponseError(res)) ?? `HTTP ${res.status}`);
		const reply: { branch: NewSessionBranch } | { refused: string } =
			await res.json();
		if ("refused" in reply) return refused(reply.refused);
		// why: the selector already names the picked node
		return { kind: "resolved", branch: { ...reply.branch, node: undefined } };
	} catch (error) {
		return refused(error instanceof Error ? error.message : String(error));
	}
}
