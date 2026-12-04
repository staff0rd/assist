import { formatItemId } from "../../../../../backlog/formatItemId";
import type { BacklogFilter } from "../../../../../backlog/web/parseBacklogFilter";
import type {
	BacklogItemSummary,
	BacklogStatus,
} from "../../../../../backlog/web/ui/types";

type BacklogSection = { label: string; items: BacklogItemSummary[] };

const sectionsByFilter: Record<
	BacklogFilter,
	{ label: string; status: BacklogStatus }[]
> = {
	todo: [
		{ label: "In progress", status: "in-progress" },
		{ label: "Todo", status: "todo" },
	],
	done: [
		{ label: "Done", status: "done" },
		{ label: "Won't do", status: "wontdo" },
	],
	all: [
		{ label: "In progress", status: "in-progress" },
		{ label: "Todo", status: "todo" },
		{ label: "Done", status: "done" },
		{ label: "Won't do", status: "wontdo" },
	],
};

function matches(item: BacklogItemSummary, query: string): boolean {
	const q = query.trim().toLowerCase();
	if (!q) return true;
	return (
		item.name.toLowerCase().includes(q) ||
		formatItemId(item.id).includes(q.replace(/^#/, ""))
	);
}

/** Sections for the filter, keeping the server's newest-first order and dropping empty ones. */
export function groupBacklogItems(
	items: BacklogItemSummary[],
	filter: BacklogFilter,
	query: string,
): BacklogSection[] {
	const shown = items.filter((item) => matches(item, query));
	return sectionsByFilter[filter]
		.map(({ label, status }) => ({
			label,
			items: shown.filter((item) => item.status === status),
		}))
		.filter((section) => section.items.length > 0);
}
