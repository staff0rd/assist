import FormControlLabel from "@mui/material/FormControlLabel";
import Switch from "@mui/material/Switch";
import { StopCardActivation } from "../../../../../../../../StopCardActivation";

// The theme zeroes a switch label's marginLeft through this same selector, which outranks a plain sx margin.
const inlineSx = {
	my: 0,
	flexShrink: 0,
	"&:has(.MuiSwitch-root)": { mx: 1 },
} as const;

export function CardToggle({
	label,
	checked,
	onChange,
	inline = false,
}: {
	label: string;
	checked: boolean;
	onChange: (enabled: boolean) => void;
	inline?: boolean;
}) {
	return (
		<StopCardActivation>
			<FormControlLabel
				sx={inline ? inlineSx : { m: 0, mt: 0.5 }}
				control={
					<Switch
						size="small"
						checked={checked}
						onChange={(e) => onChange(e.target.checked)}
					/>
				}
				label={label}
				slotProps={{
					typography: { variant: "caption", color: "text.secondary" },
				}}
			/>
		</StopCardActivation>
	);
}
