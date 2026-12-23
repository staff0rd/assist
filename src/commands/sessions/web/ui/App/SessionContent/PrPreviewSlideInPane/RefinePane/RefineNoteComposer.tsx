import { Button, Stack, TextField } from "@mui/material";
import { useState } from "react";
import { useReportUnsentText } from "../../useReportUnsentText";

export function RefineNoteComposer({
	number,
	onSend,
}: {
	number: string;
	onSend: (note: string) => void;
}) {
	const [note, setNote] = useState("");
	useReportUnsentText(note.trim() ? "your note" : undefined);
	return (
		<Stack
			direction="row"
			spacing={1}
			data-preview-skip
			sx={{ gridColumn: "2 / -1", mt: 0.5, alignItems: "flex-start" }}
		>
			<TextField
				size="small"
				fullWidth
				multiline
				autoFocus
				label={`What needs work in criterion ${number}?`}
				value={note}
				onChange={(e) => setNote(e.target.value)}
				onKeyDown={(e) => {
					if (e.key === "Enter" && !e.shiftKey && note.trim()) {
						e.preventDefault();
						onSend(note);
					}
				}}
			/>
			<Button
				variant="contained"
				disabled={!note.trim()}
				onClick={() => onSend(note)}
			>
				Send
			</Button>
			<Button onClick={() => onSend("")}>Skip</Button>
		</Stack>
	);
}
