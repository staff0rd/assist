import { Button, Stack } from "@mui/material";
import { useState } from "react";
import { usePreviewPrimaryAction } from "../../../usePreviewPrimaryAction";
import { useReportUnsentText } from "../../useReportUnsentText";
import type { CheckActionsProps } from "./CheckActionsProps";
import { CheckNoteField } from "./CheckNoteField";

export function CheckActions({ onResult }: CheckActionsProps) {
	const [note, setNote] = useState("");
	useReportUnsentText(note.trim() ? "your note" : undefined);
	const primary = usePreviewPrimaryAction();
	return (
		<>
			<CheckNoteField value={note} onChange={setNote} />
			<Stack
				direction="row"
				spacing={1}
				sx={{
					px: 2,
					py: 1.5,
					alignItems: "center",
					justifyContent: "flex-end",
				}}
			>
				<Button
					color="error"
					variant="outlined"
					onClick={() => onResult("doesn't work", note)}
				>
					Doesn't work
				</Button>
				<Button
					color="success"
					variant="contained"
					onClick={() => onResult("works", note)}
					{...primary}
				>
					Works
				</Button>
			</Stack>
		</>
	);
}
