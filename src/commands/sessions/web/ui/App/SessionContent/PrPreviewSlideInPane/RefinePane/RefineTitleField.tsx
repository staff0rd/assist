import { InputBase } from "@mui/material";
import { refineInPlaceFieldSx } from "./refineInPlaceFieldSx";

export function RefineTitleField({
	title,
	onChange,
}: {
	title: string;
	onChange: (title: string) => void;
}) {
	return (
		<InputBase
			multiline
			fullWidth
			value={title}
			placeholder="Story title"
			inputProps={{ "aria-label": "Title" }}
			sx={[refineInPlaceFieldSx, { typography: "h6" }]}
			onChange={(e) => onChange(e.target.value)}
		/>
	);
}
