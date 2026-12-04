import type { BacklogFilter } from "../../../../../backlog/web/parseBacklogFilter";

const emptyByFilter: Record<BacklogFilter, string> = {
	todo: "No open items",
	done: "No done items",
	all: "No items",
};

export function emptyBacklogText(filter: BacklogFilter, query: string): string {
	return query.trim() ? "No matching items" : emptyByFilter[filter];
}
