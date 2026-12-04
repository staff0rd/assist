import CheckIcon from "@mui/icons-material/Check";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import type { PinCard } from "./pinCardStore";
import { pinAreaCopy } from "./pinAreaCopy";

function outcomeText(card: PinCard): string {
	if (card.outcome === "approved") return pinAreaCopy(card.area).approved;
	if (card.outcome === "dismissed")
		return "Dismissed: the PIN is on the desktop.";
	return "Not approved: the unlock expired or was already used.";
}

export function PhonePinOutcome({
	card,
	onClose,
}: {
	card: PinCard;
	onClose: () => void;
}) {
	const approved = card.outcome === "approved";
	return (
		<Box
			role="status"
			sx={{ display: "flex", alignItems: "center", gap: 1, fontSize: 15 }}
		>
			<CheckIcon
				aria-hidden
				sx={{ color: approved ? "success.main" : "text.secondary" }}
			/>
			<Box component="span" sx={{ flexGrow: 1 }}>
				{outcomeText(card)}
			</Box>
			<Button variant="text" onClick={onClose}>
				Close
			</Button>
		</Box>
	);
}
