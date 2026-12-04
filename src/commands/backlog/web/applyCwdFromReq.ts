import type { IncomingMessage } from "node:http";
import { defaultBacklogDir, setBacklogDir } from "../getBacklogDir";

function cwdParam(req: IncomingMessage): string | undefined {
	const url = new URL(req.url ?? "/", "http://localhost");
	return url.searchParams.get("cwd") ?? undefined;
}

/**
 * Point the backlog at the repo named by the request's `cwd` query param, or
 * back at the server's own cwd when absent. Handlers call this before touching
 * the backlog so each request operates on its own repo's origin.
 */
export function applyCwdFromReq(req: IncomingMessage): void {
	setBacklogDir(cwdParam(req));
}

/**
 * The repo dir a request targets, without touching the process-wide backlog
 * dir, so concurrent requests for different repos can't race.
 */
export function requestDir(req: IncomingMessage): string {
	return cwdParam(req) ?? defaultBacklogDir();
}
