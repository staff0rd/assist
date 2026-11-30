import { Box } from "@mui/material";
import type { ReactNode } from "react";
import type { RefineVerdict } from "../../../../../../../github/issue/refine/RefinePreview";
import { refineCriterionRowSx } from "./refineCriterionRowSx";

export function RefineCriterionItem({
	verdict,
	children,
}: {
	verdict: RefineVerdict | null;
	children: ReactNode;
}) {
	return (
		<Box component="li" sx={refineCriterionRowSx(verdict)}>
			{children}
		</Box>
	);
}
