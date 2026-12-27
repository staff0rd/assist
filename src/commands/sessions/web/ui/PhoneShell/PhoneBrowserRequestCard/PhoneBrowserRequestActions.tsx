import Box from "@mui/material/Box";
import Button from "@mui/material/Button";

const buttonSx = { borderRadius: "12px", flex: 1 } as const;

export function PhoneBrowserRequestActions({
	canAllow,
	disabled,
	onDeny,
	onAllow,
}: {
	canAllow: boolean;
	disabled: boolean;
	onDeny: () => void;
	onAllow: () => void;
}) {
	return (
		<Box sx={{ display: "flex", gap: 1 }}>
			<Button
				variant="outlined"
				color="error"
				sx={buttonSx}
				disabled={disabled}
				onClick={onDeny}
			>
				Deny
			</Button>
			{canAllow && (
				<Button
					variant="contained"
					disableElevation
					sx={buttonSx}
					disabled={disabled}
					onClick={onAllow}
				>
					Allow
				</Button>
			)}
		</Box>
	);
}
