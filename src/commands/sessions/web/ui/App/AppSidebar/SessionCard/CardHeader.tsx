import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { CardHeaderActions } from "./CardHeader/CardHeaderActions";
import type { CardHeaderProps } from "../../../types";
import { sessionTypeSize } from "../../sessionTypeSize";
import { CardTitle } from "./CardHeader/CardTitle";

const busySx = {
	gridColumn: 2,
	gridRow: 2,
	color: "text.disabled",
	fontSize: sessionTypeSize("caption"),
} as const;

const headerRowSx = {
	gridColumn: "1 / -1",
	gridRow: 1,
	display: "flex",
	alignItems: "center",
	columnGap: 1,
	minWidth: 0,
} as const;

export function CardHeader({
	session,
	loading,
	onRetry,
	onRestart,
	onStartOver,
	onDismiss,
	childDismiss,
}: CardHeaderProps) {
	return (
		<>
			<Box sx={headerRowSx}>
				<CardTitle session={session} loading={loading} />
				<CardHeaderActions
					session={session}
					loading={loading}
					onRetry={onRetry}
					onRestart={onRestart}
					onStartOver={onStartOver}
					onDismiss={onDismiss}
					childDismiss={childDismiss}
				/>
			</Box>
			{loading && (
				<Typography variant="caption" sx={busySx}>
					{session.closing ? "Closing…" : "Starting…"}
				</Typography>
			)}
		</>
	);
}
