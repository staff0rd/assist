import { ToggleButton, ToggleButtonGroup } from "@mui/material";
import type { RefineVerdict } from "../../../../../../../github/issue/refine/RefinePreview";

export function CriterionVerdict({
	number,
	value,
	onChange,
}: {
	number: string;
	value: RefineVerdict | null;
	onChange: (verdict: RefineVerdict | null) => void;
}) {
	return (
		<ToggleButtonGroup
			exclusive
			size="small"
			value={value}
			aria-label={`Verdict for criterion ${number}`}
			onChange={(_, next: RefineVerdict | null) => onChange(next)}
			sx={{ flexShrink: 0 }}
		>
			<ToggleButton value="ok" color="success">
				To standard
			</ToggleButton>
			<ToggleButton value="work" color="warning">
				Needs work
			</ToggleButton>
		</ToggleButtonGroup>
	);
}
