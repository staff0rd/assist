import Box from "@mui/material/Box";
import { PhonePinActions } from "./PhonePinActions";
import { PhonePinEyebrow } from "./PhonePinEyebrow";
import { PhonePinValue } from "./PhonePinValue";
import { pinAreaCopy } from "./pinAreaCopy";
import type { PinCard } from "./pinCardStore";

export function PhonePinPrompt({
	card,
	onApprove,
	onDismiss,
}: {
	card: PinCard;
	onApprove: () => void;
	onDismiss: () => void;
}) {
	const copy = pinAreaCopy(card.area);
	return (
		<>
			<PhonePinEyebrow label={copy.eyebrow} phase={card.phase} />
			<Box
				id="phone-pin-title"
				sx={{ fontSize: 19, fontWeight: 600, lineHeight: 1.3 }}
			>
				{copy.title}
			</Box>
			<Box sx={{ fontSize: 15, color: "text.secondary", lineHeight: 1.45 }}>
				{card.label ? `${card.label}. ` : ""}Approve only if you agreed to the
				change.
			</Box>
			<PhonePinValue pin={card.pin} />
			<PhonePinActions
				busy={card.outcome === "approving"}
				onApprove={onApprove}
				onDismiss={onDismiss}
			/>
		</>
	);
}
