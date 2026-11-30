import { Box, Typography } from "@mui/material";
import { refineNarrativeLabelSx } from "./refineNarrativeLabelSx";
import type { RefinePushReview } from "./RefinePushReview";

export function RefineTitleChange({ review }: { review: RefinePushReview }) {
	const title = review.status === "ready" ? review.title : undefined;
	if (!title) return null;
	return (
		<Box
			aria-label="Title change"
			sx={{
				display: "flex",
				flexWrap: "wrap",
				alignItems: "baseline",
				columnGap: 1,
				bgcolor: "action.hover",
				borderRadius: 2,
				px: 1.5,
				py: 1,
			}}
		>
			<Typography variant="body2" sx={refineNarrativeLabelSx}>
				Title
			</Typography>
			{title.from && (
				<>
					<Typography
						variant="body2"
						component="s"
						sx={{ color: "text.secondary" }}
					>
						{title.from}
					</Typography>
					<Typography variant="body2" sx={{ color: "text.secondary" }}>
						→
					</Typography>
				</>
			)}
			<Typography variant="body2">{title.to}</Typography>
		</Box>
	);
}
