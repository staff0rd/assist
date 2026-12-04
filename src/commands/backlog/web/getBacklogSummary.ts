import type { IncomingMessage, ServerResponse } from "node:http";
import { respondJson } from "../../../shared/web";
import { getCachedOriginAsync } from "../getCachedOrigin";
import { loadRepoSummaries } from "../loadRepoSummaries";
import { requestDir } from "./applyCwdFromReq";

export async function getBacklogSummary(
	req: IncomingMessage,
	res: ServerResponse,
): Promise<void> {
	const url = new URL(req.url ?? "/", "http://localhost");
	const cwd = url.searchParams.get("cwd") ?? undefined;
	const knownCwds = url.searchParams.getAll("knownCwd");
	const dir = requestDir(req);
	const currentOrigin = await getCachedOriginAsync(dir);
	const allCwds = cwd ? [cwd, ...knownCwds] : knownCwds;
	respondJson(res, 200, await loadRepoSummaries(currentOrigin, allCwds, dir));
}
