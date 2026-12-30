import Box from "@mui/material/Box";
import { PhoneDecisionButton } from "../PhoneDecisionButton";

export function PhoneDecisionButtonRow({
	approveText,
	canStart,
	sending,
	approveBlocked,
	onReject,
	onApprove,
	onStart,
}: {
	approveText: string;
	canStart: boolean;
	sending: boolean;
	approveBlocked: boolean;
	onReject: () => void;
	onApprove: () => void;
	onStart: () => void;
}) {
	return (
		<Box sx={{ display: "flex", gap: 1 }}>
			<PhoneDecisionButton
				variant="outlined"
				color="error"
				disabled={sending}
				onClick={onReject}
			>
				Reject
			</PhoneDecisionButton>
			<PhoneDecisionButton
				variant={canStart ? "tonal" : "contained"}
				disabled={sending || approveBlocked}
				onClick={onApprove}
			>
				{approveText}
			</PhoneDecisionButton>
			{canStart && (
				<PhoneDecisionButton
					wide
					variant="contained"
					disabled={sending}
					onClick={onStart}
				>
					Approve + start
				</PhoneDecisionButton>
			)}
		</Box>
	);
}
