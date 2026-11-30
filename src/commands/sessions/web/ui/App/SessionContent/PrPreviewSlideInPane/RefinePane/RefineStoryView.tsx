import { Alert, Box, InputBase, Stack, Typography } from "@mui/material";
import { RefineCriteria } from "./RefineCriteria";
import { refineMonoCaptionSx } from "./refineMonoCaptionSx";
import { RefineNarrativeFields } from "./RefineNarrativeFields";
import { RefinePushControl } from "./RefinePushControl";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { refineStoryStatus } from "./refineStoryStatus";

type RefineStoryViewProps = {
	story: RefineStoryDraft;
	pushing: boolean;
	error: string | null;
	onChange: (story: RefineStoryDraft) => void;
	onPush: () => void;
};

export function RefineStoryView({
	story,
	pushing,
	error,
	onChange,
	onPush,
}: RefineStoryViewProps) {
	return (
		<Stack spacing={1.5} sx={{ p: 2 }}>
			<Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
				<Typography variant="caption" sx={{ ...refineMonoCaptionSx, flex: 1 }}>
					{`${story.repo}#${story.number}`}
				</Typography>
				<RefinePushControl
					status={refineStoryStatus(story)}
					everPushed={story.everPushed}
					pushing={pushing}
					onPush={onPush}
				/>
			</Box>
			<InputBase
				multiline
				fullWidth
				value={story.title}
				inputProps={{ "aria-label": "Story title" }}
				sx={{ typography: "h6" }}
				onChange={(e) => onChange({ ...story, title: e.target.value })}
			/>
			<RefineNarrativeFields
				narrative={story.narrative}
				onChange={(narrative) => onChange({ ...story, narrative })}
			/>
			<RefineCriteria story={story} onChange={onChange} />
			{error && <Alert severity="error">{error}</Alert>}
		</Stack>
	);
}
