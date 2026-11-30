import { Box, Button, Stack, Typography } from "@mui/material";
import type { RefineFix } from "../../../../../../../github/issue/refine/refineFlagSchema";

function fixOutcome(fix: RefineFix) {
	if (!fix.criteria.length)
		return (
			<Typography variant="body2" color="text.secondary">
				Remove this criterion
			</Typography>
		);
	return fix.criteria.map((text, i) => (
		<Typography key={`${i}-${text}`} variant="body2">
			{fix.criteria.length > 1 ? `${i + 1}. ${text}` : text}
		</Typography>
	));
}

export function RefineFixOption({
	fix,
	onUse,
}: {
	fix: RefineFix;
	onUse: () => void;
}) {
	return (
		<Stack
			direction="row"
			spacing={1}
			sx={{ alignItems: "flex-start", justifyContent: "space-between" }}
		>
			<Box sx={{ minWidth: 0 }}>
				<Typography variant="caption" sx={{ fontWeight: 600 }}>
					{fix.label}
				</Typography>
				{fixOutcome(fix)}
			</Box>
			<Button
				size="small"
				variant="outlined"
				aria-label={`Use ${fix.label}`}
				onClick={onUse}
			>
				Use
			</Button>
		</Stack>
	);
}
