import Button from "@mui/material/Button";
import { useState } from "react";
import type { CheckResult } from "../../../../shared/askCheckInputSchema";
import type { CheckActionsProps } from "../../App/SessionContent/PrPreviewSlideInPane/CheckPane/CheckActionsProps";
import { PhoneCheckNoteField } from "./PhoneCheckNoteField";
import { PhoneCheckResultRow } from "./PhoneCheckResultRow";

export function PhoneCheckActions({
	onResult,
	onClose,
}: CheckActionsProps & { onClose: () => void }) {
	const [note, setNote] = useState("");
	const [sending, setSending] = useState(false);
	const send = (result: CheckResult) => {
		setSending(true);
		onResult(result, note);
	};
	const dismiss = () => {
		setSending(true);
		onClose();
	};
	return (
		<>
			<PhoneCheckNoteField value={note} onChange={setNote} />
			<PhoneCheckResultRow disabled={sending} onSend={send} />
			<Button
				variant="text"
				fullWidth
				sx={{ color: "text.secondary" }}
				disabled={sending}
				onClick={dismiss}
			>
				Dismiss
			</Button>
		</>
	);
}
