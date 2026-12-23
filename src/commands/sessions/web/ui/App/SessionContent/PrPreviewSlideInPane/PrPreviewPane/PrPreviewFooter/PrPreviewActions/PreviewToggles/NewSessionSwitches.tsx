import FormControlLabel from "@mui/material/FormControlLabel";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import type { NewSessionSettings } from "../../../../../../../../../shared/newSessionSettingsSchema";
import { sessionTextSize } from "../../../../../../sessionTextSize";
import { newSessionSwitches } from "../../../../../newSessionSwitches";

const labelSx = {
	mr: 0,
	"& .MuiFormControlLabel-label": { fontSize: sessionTextSize(13) },
} as const;

export function NewSessionSwitches({
	settings,
	onChange,
}: {
	settings: NewSessionSettings;
	onChange: (settings: NewSessionSettings) => void;
}) {
	return (
		<Stack direction="row" spacing={2} useFlexGap sx={{ mr: "auto" }}>
			{newSessionSwitches(settings).map(({ key, label, hint, checked }) => (
				<FormControlLabel
					key={key}
					control={
						<Switch
							checked={checked}
							onChange={(e) =>
								onChange({ ...settings, [key]: e.target.checked })
							}
						/>
					}
					label={label}
					title={hint}
					sx={labelSx}
				/>
			))}
		</Stack>
	);
}
