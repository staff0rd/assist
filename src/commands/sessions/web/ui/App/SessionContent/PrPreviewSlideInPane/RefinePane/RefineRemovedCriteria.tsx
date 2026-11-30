import { Box } from "@mui/material";
import { RefineAppliedFixNote } from "./RefineAppliedFixNote";
import type { RefineFixActions } from "./RefineFixActions";
import type { RefineStoryDraft } from "./RefineStoryDraft";

export function RefineRemovedCriteria({
	story,
	onFix,
}: {
	story: RefineStoryDraft;
	onFix: RefineFixActions;
}) {
	const removed = story.fixes
		.map((fix, applied) => ({ fix, applied }))
		.filter(({ fix }) => !fix.texts.length);
	if (!removed.length) return null;
	return (
		<Box aria-label="Removed criteria" sx={{ display: "grid", px: 1 }}>
			{removed.map(({ fix, applied }) => (
				<RefineAppliedFixNote
					key={`${applied}-${fix.original}`}
					label={fix.label}
					original={fix.original}
					onUndo={() => onFix.undo(applied)}
				/>
			))}
		</Box>
	);
}
