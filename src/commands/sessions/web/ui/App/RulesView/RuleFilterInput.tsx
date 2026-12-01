import SearchIcon from "@mui/icons-material/Search";
import InputAdornment from "@mui/material/InputAdornment";
import TextField from "@mui/material/TextField";

export function RuleFilterInput({
	value,
	onChange,
}: {
	value: string;
	onChange: (value: string) => void;
}) {
	return (
		<TextField
			size="small"
			autoComplete="off"
			placeholder="Filter rules, e.g. commit or doc*"
			value={value}
			onChange={(event) => onChange(event.target.value)}
			sx={(t) => ({
				minWidth: 0,
				flex: `1 1 ${t.spacing(35)}`,
				maxWidth: t.spacing(52.5),
			})}
			slotProps={{
				htmlInput: { "aria-label": "Filter rules" },
				input: {
					startAdornment: (
						<InputAdornment position="start">
							<SearchIcon fontSize="small" color="disabled" />
						</InputAdornment>
					),
				},
			}}
		/>
	);
}
