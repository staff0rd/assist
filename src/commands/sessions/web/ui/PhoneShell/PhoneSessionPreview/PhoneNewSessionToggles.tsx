import Box from "@mui/material/Box";
import Switch from "@mui/material/Switch";
import type { NewSessionSettings } from "../../../../shared/newSessionSettingsSchema";
import { newSessionSwitches } from "../../App/SessionContent/newSessionSwitches";
import { touchTarget } from "../../designSystem/touchTarget";

const rowSx = {
	display: "flex",
	alignItems: "center",
	gap: 1.5,
	minHeight: touchTarget,
	py: 1,
	borderTop: 1,
	borderColor: "divider",
	fontSize: 16,
} as const;

const hintSx = { fontSize: 13, color: "text.secondary" } as const;

export function PhoneNewSessionToggles({
	settings,
	onChange,
}: {
	settings: NewSessionSettings;
	onChange: (settings: NewSessionSettings) => void;
}) {
	return (
		<Box>
			{newSessionSwitches(settings).map(({ key, label, hint, checked }) => (
				<Box key={key} component="label" sx={rowSx}>
					<Box sx={{ flex: 1, minWidth: 0 }}>
						{label}
						<Box sx={hintSx}>{hint}</Box>
					</Box>
					<Switch
						checked={checked}
						onChange={(e) => onChange({ ...settings, [key]: e.target.checked })}
						slotProps={{ input: { "aria-label": label } }}
					/>
				</Box>
			))}
		</Box>
	);
}
