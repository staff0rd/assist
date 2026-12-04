import Box from "@mui/material/Box";
import { safeAreaInsets } from "../designSystem/safeAreaInsets";
import { PhonePinOutcome } from "./PhonePinCard/PhonePinOutcome";
import { PhonePinPrompt } from "./PhonePinCard/PhonePinPrompt";
import type { PinCard } from "./PhonePinCard/pinCardStore";

const cardSx = {
	display: "flex",
	flexDirection: "column",
	gap: 2,
	px: 2,
	pt: 2,
	bgcolor: "background.paper",
	borderTop: 1,
	borderColor: "divider",
} as const;

export function PhonePinCard({
	card,
	keyboardOpen,
	onClose,
	...actions
}: {
	card: PinCard;
	keyboardOpen: boolean;
	onApprove: () => void;
	onDismiss: () => void;
	onClose: () => void;
}) {
	const pb = keyboardOpen ? 1.5 : `calc(${safeAreaInsets.bottom} + 12px)`;
	const settled = card.outcome && card.outcome !== "approving";
	return (
		<Box
			component="section"
			aria-labelledby={settled ? undefined : "phone-pin-title"}
			sx={{ ...cardSx, pb }}
			data-testid="phone-pin-card"
		>
			{settled ? (
				<PhonePinOutcome card={card} onClose={onClose} />
			) : (
				<PhonePinPrompt card={card} {...actions} />
			)}
		</Box>
	);
}
