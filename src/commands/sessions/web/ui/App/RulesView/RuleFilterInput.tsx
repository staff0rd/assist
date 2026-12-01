import SearchIcon from "@mui/icons-material/Search";
import InputAdornment from "@mui/material/InputAdornment";
import TextField from "@mui/material/TextField";
import type { ReactNode } from "react";
import { RuleFilterClear } from "./RuleFilterClear";
import { WildcardHint } from "./WildcardHint";

export function RuleFilterInput({
	value,
	hint,
	onChange,
}: {
	value: string;
	hint: ReactNode | undefined;
	onChange: (value: string) => void;
}) {
	return (
		<TextField
			size="small"
			autoComplete="off"
			placeholder="Filter rules, e.g. commit or doc*"
			value={value}
			onChange={(event) => onChange(event.target.value)}
			onKeyDown={(event) => {
				if (event.key === "Escape") onChange("");
			}}
			helperText={hint ?? <WildcardHint />}
			sx={(t) => ({
				minWidth: 0,
				flex: `1 1 ${t.spacing(35)}`,
				maxWidth: t.spacing(52.5),
			})}
			slotProps={{
				htmlInput: { "aria-label": "Filter rules" },
				formHelperText: { sx: { mx: 0 } },
				input: {
					startAdornment: (
						<InputAdornment position="start">
							<SearchIcon fontSize="small" color="disabled" />
						</InputAdornment>
					),
					endAdornment: value && (
						<RuleFilterClear onClear={() => onChange("")} />
					),
				},
			}}
		/>
	);
}
