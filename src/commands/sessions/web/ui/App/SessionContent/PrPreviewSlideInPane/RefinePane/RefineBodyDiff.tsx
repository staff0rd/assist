import { Box, Typography } from "@mui/material";
import { useMemo, useState } from "react";
import { FileDiff } from "../../../DiffContent/FileDiff";
import type { HighLevelDiffComments } from "../HighLevelDiffComments";
import { refineBodyDiffFile } from "./refineBodyDiffFile";

export function RefineBodyDiff({
	path,
	diff,
	comments,
}: {
	path: string;
	diff: string;
	comments: HighLevelDiffComments;
}) {
	const [collapsed, setCollapsed] = useState(false);
	const file = useMemo(() => refineBodyDiffFile(path, diff), [path, diff]);
	if (!file)
		return (
			<Typography variant="body2" sx={{ color: "text.secondary" }}>
				No change to the body.
			</Typography>
		);
	return (
		<Box aria-label="Body diff" sx={{ minWidth: 0 }}>
			<FileDiff
				file={file}
				viewType="unified"
				cwd={comments.cwd}
				collapsed={collapsed}
				onToggle={() => setCollapsed(!collapsed)}
				onComment={comments.onComment}
				commentUnavailable={comments.unavailable}
			/>
		</Box>
	);
}
