import type { AutopilotItemView } from "../../../../../autopilot/AutopilotItemView";

export function pageDelivered(
	items: AutopilotItemView[],
	limit: number,
	all: boolean,
) {
	const isFinished = (item: AutopilotItemView) =>
		item.status === "done" || item.status === "wontdo";
	const stalled = items.filter((item) => !isFinished(item));
	const finished = items.filter(isFinished);
	return {
		shown: [...stalled, ...(all ? finished : finished.slice(0, limit))],
		hasMore: finished.length > limit,
	};
}
