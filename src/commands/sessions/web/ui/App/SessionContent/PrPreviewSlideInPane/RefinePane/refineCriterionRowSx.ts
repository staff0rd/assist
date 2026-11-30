import type { Theme } from "@mui/material";
import type { RefineVerdict } from "../../../../../../../github/issue/refine/RefinePreview";

export const refineCriterionRowSx = (verdict: RefineVerdict | null) =>
	({
		display: "grid",
		gridTemplateColumns: "24px minmax(0, 1fr) max-content",
		columnGap: 1,
		rowGap: 0.75,
		alignItems: "start",
		py: 1.25,
		pl: 0.75,
		pr: 1.25,
		borderTop: 1,
		borderColor: "divider",
		"&:first-of-type": { borderTop: 0 },
		bgcolor: (t: Theme) =>
			verdict === "ok" ? t.tokens.color.wash.success : "transparent",
		transition: "background-color .2s ease",
	}) as const;
