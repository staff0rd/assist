import { Box } from "@mui/material";
import type { RefineVerdict } from "../../../../../../../github/issue/refine/RefinePreview";
import { CriterionVerdict } from "./CriterionVerdict";
import type { RefineCriterionActions } from "./RefineCriterionActions";
import { RefineMoveCriterion } from "./RefineMoveCriterion";

export function RefineCriterionControls({
	number,
	verdict,
	actions,
	onVerdict,
	onMove,
}: {
	number: string;
	verdict: RefineVerdict | null;
	actions: RefineCriterionActions | undefined;
	onVerdict: (verdict: RefineVerdict | null) => void;
	onMove: (toId: string | null) => void;
}) {
	return (
		<Box data-preview-skip sx={{ display: "flex", alignItems: "center" }}>
			<CriterionVerdict number={number} value={verdict} onChange={onVerdict} />
			{actions && (
				<RefineMoveCriterion
					number={number}
					actions={actions}
					onMove={onMove}
				/>
			)}
		</Box>
	);
}
