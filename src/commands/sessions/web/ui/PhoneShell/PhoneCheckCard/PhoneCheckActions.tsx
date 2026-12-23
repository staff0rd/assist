import type { CheckActionsProps } from "../../App/SessionContent/PrPreviewSlideInPane/CheckPane/CheckActionsProps";
import { PhoneCheckNoteField } from "./PhoneCheckNoteField";
import { PhoneCheckResultRow } from "./PhoneCheckResultRow";

export function PhoneCheckActions({
	note,
	setNote,
	sending,
	onResult,
}: CheckActionsProps & {
	note: string;
	setNote: (note: string) => void;
	sending: boolean;
}) {
	return (
		<>
			<PhoneCheckNoteField value={note} onChange={setNote} />
			<PhoneCheckResultRow
				disabled={sending}
				onSend={(result) => onResult(result, note)}
			/>
		</>
	);
}
