import { completedStatuses, openStatuses } from "../completedStatuses";
import type { BacklogStatus } from "../types";
import type { BacklogFilter } from "./parseBacklogFilter";

export function statusesForFilter(
	filter: BacklogFilter,
): readonly BacklogStatus[] | undefined {
	if (filter === "all") return undefined;
	return filter === "done" ? completedStatuses : openStatuses;
}
