import type { LinkItem } from "./linkItemState";
import type { BoardColor, BoardStatus } from "./LinkState";

type ProjectItem = {
	project?: { title: string } | null;
	fieldValueByName?: {
		name?: string | null;
		color?: BoardColor;
		updatedAt?: string;
	} | null;
};

export type BoardLinkItem = LinkItem & {
	projectItems?: { nodes?: (ProjectItem | null)[] | null } | null;
};

export function linkItemBoard(
	item: BoardLinkItem | null | undefined,
): BoardStatus | undefined {
	if (item?.__typename !== "Issue" || item.state !== "OPEN") return undefined;
	let latest: BoardStatus | undefined;
	let latestAt = "";
	for (const node of item.projectItems?.nodes ?? []) {
		const { name, color, updatedAt } = node?.fieldValueByName ?? {};
		if (!node?.project || !name || !color || !updatedAt) continue;
		if (updatedAt <= latestAt) continue;
		latestAt = updatedAt;
		latest = { name, color, project: node.project.title };
	}
	return latest;
}
