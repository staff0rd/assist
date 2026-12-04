import Box from "@mui/material/Box";
import { FilterInput } from "../../../../FilterInput";
import { useHistorySearchQuery } from "../../../useHistorySearchQuery";
import {
	HistoryCards,
	type HistoryCardsProps,
} from "./HistoryList/HistoryCards";
import { HistoryNotice } from "./HistoryList/HistoryNotice";
import { HistorySearchResults } from "./HistoryList/HistorySearchResults";
import { useHistorySearch } from "./HistoryList/useHistorySearch";
import { historyForRepo } from "./HistoryList/historyForRepo";
import { useRepoSelectionContext } from "../../../../useRepoSelectionContext";

export function HistoryList({ sessions, ...handlers }: HistoryCardsProps) {
	const { selectedCwd, selectedNode } = useRepoSelectionContext();
	const { query, setQuery } = useHistorySearchQuery();
	const search = useHistorySearch(selectedCwd, selectedNode, query);
	const filtered = historyForRepo(sessions, selectedCwd, selectedNode);

	return (
		<Box
			sx={{
				flex: 1,
				display: "flex",
				flexDirection: "column",
				overflow: "hidden",
			}}
		>
			{selectedCwd && (
				<FilterInput
					value={query}
					onChange={setQuery}
					placeholder="Search history..."
				/>
			)}
			{search.status === "idle" ? (
				<HistoryCards
					sessions={filtered}
					empty={<HistoryNotice>No history for this repo</HistoryNotice>}
					{...handlers}
				/>
			) : (
				<HistorySearchResults
					search={search}
					{...handlers}
					onView={(s) => handlers.onView(s, query.trim())}
				/>
			)}
		</Box>
	);
}
