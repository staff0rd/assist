import Box from "@mui/material/Box";
import { reviewPhaseBadgeSx } from "../designSystem/reviewPhaseBadgeSx";

export function ReviewPhaseBadge({ label }: { label: string }) {
	return (
		<Box component="span" sx={reviewPhaseBadgeSx}>
			{label}
		</Box>
	);
}
