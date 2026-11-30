import AddIcon from "@mui/icons-material/Add";
import { Button, Stack, TextField } from "@mui/material";
import { useState } from "react";

export function RefineAddCriterion({
	onAdd,
}: {
	onAdd: (text: string) => void;
}) {
	const [text, setText] = useState<string | null>(null);
	if (text === null)
		return (
			<Button
				size="small"
				startIcon={<AddIcon />}
				onClick={() => setText("")}
				sx={{ alignSelf: "flex-start" }}
				data-preview-skip
			>
				Add criterion
			</Button>
		);
	const add = () => {
		onAdd(text);
		setText(null);
	};
	return (
		<Stack
			direction="row"
			spacing={1}
			data-preview-skip
			sx={{ alignItems: "flex-start" }}
		>
			<TextField
				size="small"
				fullWidth
				multiline
				autoFocus
				label="New criterion"
				value={text}
				onChange={(e) => setText(e.target.value)}
				onKeyDown={(e) => {
					if (e.key === "Enter" && !e.shiftKey && text.trim()) {
						e.preventDefault();
						add();
					}
				}}
			/>
			<Button variant="contained" disabled={!text.trim()} onClick={add}>
				Add
			</Button>
			<Button onClick={() => setText(null)}>Cancel</Button>
		</Stack>
	);
}
