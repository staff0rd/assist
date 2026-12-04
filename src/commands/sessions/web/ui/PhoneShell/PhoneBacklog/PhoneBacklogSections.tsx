import Box from "@mui/material/Box";
import type { BacklogFilter } from "../../../../../backlog/web/parseBacklogFilter";
import { useScreenTiming } from "../../clientTimings/useScreenTiming";
import type { SessionInfo } from "../../types";
import { emptyBacklogText } from "./emptyBacklogText";
import { groupBacklogItems } from "./groupBacklogItems";
import { PhoneBacklogSection } from "./PhoneBacklogSection";
import { phoneEmptySx } from "../phoneEmptySx";
import { usePhoneBacklogItems } from "./usePhoneBacklogItems";

type Props = {
	cwd: string;
	filter: BacklogFilter;
	query: string;
	sessions: SessionInfo[];
};

export function PhoneBacklogSections({ cwd, filter, query, sessions }: Props) {
	const { items, loading, error } = usePhoneBacklogItems(cwd, filter);
	useScreenTiming("backlog-items", !loading, cwd);
	if (loading) return <Box sx={phoneEmptySx}>Loading…</Box>;
	if (error && items.length === 0) return <Box sx={phoneEmptySx}>{error}</Box>;

	const sections = groupBacklogItems(items, filter, query);
	if (sections.length === 0)
		return <Box sx={phoneEmptySx}>{emptyBacklogText(filter, query)}</Box>;
	return sections.map(({ label, items }) => (
		<PhoneBacklogSection
			key={label}
			label={label}
			items={items}
			cwd={cwd}
			sessions={sessions}
		/>
	));
}
