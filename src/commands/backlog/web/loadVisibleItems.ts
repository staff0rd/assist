import type { IncomingMessage } from "node:http";
import {
	loadBacklogSummaries,
	searchBacklogSummaries,
} from "../loadBacklogSummaries";
import { markOrderEnds } from "../markOrderEnds";
import type { BacklogItemSummary } from "../types";
import { requestDir } from "./applyCwdFromReq";
import { parseBacklogFilter } from "./parseBacklogFilter";
import { statusesForFilter } from "./statusesForFilter";

/**
 * Load lightweight item summaries (or search results) for the web list,
 * honouring the `filter` query param (todo | done | all, defaulting to todo) in
 * the database query so completed items stay off the wire by default.
 * Relations are never loaded here — they load on demand when an individual
 * item is opened.
 */
export async function loadVisibleItems(
	req: IncomingMessage,
): Promise<BacklogItemSummary[]> {
	const params = new URL(req.url ?? "/", "http://localhost").searchParams;
	const q = params.get("q");
	const statuses = statusesForFilter(parseBacklogFilter(params.get("filter")));
	const dir = requestDir(req);
	return markOrderEnds(
		await (q
			? searchBacklogSummaries(q, dir, statuses)
			: loadBacklogSummaries(dir, statuses)),
	);
}
