import { cloneTargetDir } from "../../../backlog/cloneTargetDir";
import { resolveRepoLocation } from "../../../backlog/resolveRepoLocation";
import { expandTilde } from "../../../../shared/expandTilde";
import { loadConfig } from "../../../../shared/loadConfig";
import { resolveNodeName } from "../../shared/resolveNodeName";
import { daemonLog } from "../daemonLog";
import { pinnedSuffix } from "./pinCreate";

/**
 * On the pinned node, turns a forwarded create's `pinnedOrigin` into this
 * node's own clone of the repo. Returns an error message when there is none.
 */
export function resolvePinnedCwd(
	data: Record<string, unknown>,
): string | undefined {
	const origin = data.pinnedOrigin;
	if (typeof origin !== "string") return undefined;
	delete data.pinnedOrigin;
	const baseDir = expandTilde(loadConfig().clone.baseDir);
	const { cwd } = resolveRepoLocation(origin, undefined, baseDir);
	const node = resolveNodeName();
	if (!cwd) {
		const where = cloneTargetDir(origin, baseDir) ?? baseDir;
		daemonLog(
			`${data.type} pinned here: ${origin} not cloned at ${where} trace=${data.traceId}`,
		);
		return `${origin} isn't cloned on ${node} (expected ${where}).${pinnedSuffix(node)}`;
	}
	data.cwd = cwd;
	daemonLog(`${data.type} pinned here: cwd=${cwd} trace=${data.traceId}`);
	return undefined;
}
