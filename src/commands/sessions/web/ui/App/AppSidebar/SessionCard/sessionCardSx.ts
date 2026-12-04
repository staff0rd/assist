import { type SxProps, type Theme } from "@mui/material/styles";
import type { DisplayStatus } from "../../../displayStatus";
import type { TransferTone } from "../../../transfer/transferIndicator";
import { selectionSx } from "./sessionCardSx/selectionSx";
import { transferCardSx } from "./sessionCardSx/transferCardSx";

const attentionWash: Partial<
	Record<DisplayStatus, keyof Theme["tokens"]["color"]["wash"]>
> = {
	waiting: "warning",
	question: "warning",
	design: "warning",
	check: "warning",
	error: "error",
};

function cardBackground(
	t: Theme,
	active: boolean,
	status: DisplayStatus,
	leftovers: boolean,
) {
	const wash = leftovers ? "warning" : attentionWash[status];
	if (wash) return t.tokens.color.wash[wash];
	if (active) return t.tokens.color.raised;
	return "transparent";
}

export function sessionCardSx(
	active: boolean,
	status: DisplayStatus,
	transfer?: TransferTone,
	leftovers = false,
): SxProps<Theme> {
	return (t) => ({
		display: "grid",
		columnGap: 1,
		alignItems: "center",
		textAlign: "left",
		...selectionSx(t, active),
		bgcolor: cardBackground(t, active, status, leftovers),
		cursor: active ? "default" : "pointer",
		transition:
			"background 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease",
		"&:hover": !active ? { bgcolor: "action.hover" } : undefined,
		...transferCardSx(t, active, transfer),
	});
}
