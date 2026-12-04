import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import TextField from "@mui/material/TextField";
import { useState } from "react";

function plural(count: number, noun: string): string {
	return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

function wrapUpMessage(count: number, running: number): string {
	const each =
		count === 1
			? "The session checks its own work."
			: `Each of the ${count} sessions checks its own work.`;
	const queued =
		running > 0
			? ` ${plural(running, "running session")} ${running === 1 ? "gets" : "get"} it when ${running === 1 ? "it goes" : "they go"} idle.`
			: "";
	return `${each} Sessions that are done close; sessions with leftovers stay open and list them.${queued}`;
}

export function WrapUpDialog({
	label,
	count,
	running,
	onConfirm,
	onCancel,
}: {
	label: string;
	count: number;
	running: number;
	onConfirm: (note: string) => void;
	onCancel: () => void;
}) {
	const [note, setNote] = useState("");
	return (
		<Dialog open onClose={onCancel} maxWidth="xs" fullWidth>
			<DialogTitle>Wrap up {label}</DialogTitle>
			<DialogContent
				sx={{ display: "flex", flexDirection: "column", gap: 1.75 }}
			>
				<DialogContentText>{wrapUpMessage(count, running)}</DialogContentText>
				<TextField
					label="Expectations (optional)"
					placeholder="e.g. commit everything to main, no PRs; leave GitHub issues alone"
					multiline
					minRows={3}
					size="small"
					value={note}
					onChange={(e) => setNote(e.target.value)}
					autoFocus
					slotProps={{ inputLabel: { shrink: true } }}
				/>
			</DialogContent>
			<DialogActions>
				<Button onClick={onCancel}>Cancel</Button>
				<Button variant="contained" onClick={() => onConfirm(note.trim())}>
					Wrap up {count}
				</Button>
			</DialogActions>
		</Dialog>
	);
}
