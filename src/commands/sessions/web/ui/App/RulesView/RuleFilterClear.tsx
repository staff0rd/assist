import Button from "@mui/material/Button";
import InputAdornment from "@mui/material/InputAdornment";

export function RuleFilterClear({ onClear }: { onClear: () => void }) {
	return (
		<InputAdornment position="end">
			<Button
				size="small"
				color="inherit"
				onClick={onClear}
				sx={{ color: "text.secondary", minWidth: 0 }}
			>
				Clear
			</Button>
		</InputAdornment>
	);
}
