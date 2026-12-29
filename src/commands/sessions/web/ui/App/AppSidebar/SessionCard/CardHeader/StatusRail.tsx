import CircularProgress from "@mui/material/CircularProgress";
import Box from "@mui/material/Box";
import { areChipsLoading } from "../areChipsLoading";
import { displayStatus } from "../../../../displayStatus";
import { isVerifying } from "../../../isVerifying";
import { SessionStatusGlyph } from "./SessionStatusGlyph";
import { SessionVerifyRing } from "./SessionVerifyRing";
import type { CardHeaderProps } from "../../../../types";
import { TransferGlyph } from "../../../../transfer/TransferGlyph";
import { transferIndicator } from "../../../../transfer/transferIndicator";

const railSx = {
	flexShrink: 0,
	width: 14,
	height: 20,
	display: "flex",
	alignItems: "center",
	justifyContent: "center",
	"& > *": { flexShrink: 0 },
} as const;

type StatusRailProps = Pick<CardHeaderProps, "session" | "loading">;

function RailGlyph({ session, loading }: StatusRailProps) {
	if (areChipsLoading(session, loading)) return <CircularProgress size={11} />;
	const transfer = transferIndicator(session);
	if (transfer) return <TransferGlyph {...transfer} />;
	if (isVerifying(session)) return <SessionVerifyRing />;
	return <SessionStatusGlyph status={displayStatus(session)} />;
}

export function StatusRail(props: StatusRailProps) {
	return (
		<Box data-testid="status-rail" sx={railSx}>
			<RailGlyph {...props} />
		</Box>
	);
}
