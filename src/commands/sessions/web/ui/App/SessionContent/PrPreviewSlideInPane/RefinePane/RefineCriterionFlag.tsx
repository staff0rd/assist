import { Box, Stack, Typography } from "@mui/material";
import type {
	RefineFix,
	RefineFlag,
} from "../../../../../../../github/issue/refine/refineFlagSchema";
import { RefineFixOption } from "./RefineFixOption";

const fixesSx = {
	mt: 0.5,
	p: 1,
	border: 1,
	borderStyle: "dashed",
	borderColor: "warning.main",
	borderRadius: 1,
} as const;

export function RefineCriterionFlag({
	number,
	flag,
	showFixes,
	onUse,
}: {
	number: string;
	flag: RefineFlag;
	showFixes: boolean;
	onUse: (fix: RefineFix) => void;
}) {
	return (
		<Box sx={{ gridColumn: "2 / -1", mt: 0.5 }}>
			<Typography variant="body2" sx={{ color: "warning.main" }}>
				{`Flagged: ${flag.reason}`}
			</Typography>
			{showFixes && (
				<Stack
					role="group"
					aria-label={`Suggested fixes for criterion ${number}`}
					data-preview-skip
					spacing={0.75}
					sx={fixesSx}
				>
					{flag.fixes.map((fix, i) => (
						<RefineFixOption
							key={`${i}-${fix.label}`}
							fix={fix}
							onUse={() => onUse(fix)}
						/>
					))}
				</Stack>
			)}
		</Box>
	);
}
