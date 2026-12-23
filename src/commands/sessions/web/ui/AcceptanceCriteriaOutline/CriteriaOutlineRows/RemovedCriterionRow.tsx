import { Box, Button } from "@mui/material";
import type { RemovedCriterion } from "../../diffCriteria/CriteriaDiff";
import { criterionNumberSx, criterionRowSx } from "../../criterionRowSx";
import { criterionTagSx } from "../../criterionTagSx";
import { removedCriterionTextSx } from "../../removedCriterionTextSx";
import { criterionChangeSx } from "../criterionChangeSx";
import { criterionIndent } from "../criterionIndent";

const restoreSx = { py: 0, flex: "none", textTransform: "none" } as const;

export function RemovedCriterionRow({
	removed: { old, text, number, depth, order },
	onRestore,
}: {
	removed: RemovedCriterion;
	onRestore: (old: number) => void;
}) {
	return (
		<Box
			sx={[criterionRowSx, criterionChangeSx("removed", depth)]}
			data-criterion-change={order}
			style={{ marginLeft: criterionIndent(depth) }}
		>
			<Box
				component="span"
				sx={[criterionNumberSx, { ml: "auto" }]}
				aria-hidden="true"
			>
				−
			</Box>
			<Box
				component="del"
				sx={removedCriterionTextSx}
				data-shown-criterion={`${number} (removed)`}
			>
				{text}
			</Box>
			<Box component="span" sx={criterionTagSx("removed")}>
				Removed
			</Box>
			<Button
				size="small"
				sx={restoreSx}
				aria-label={`Restore criterion ${number}`}
				onClick={() => onRestore(old)}
			>
				Restore
			</Button>
		</Box>
	);
}
