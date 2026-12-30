import Box from "@mui/material/Box";
import { useEffect, useRef } from "react";
import { SessionTopBarIds } from "./SessionTopBarCaptions/SessionTopBarIds";
import { SessionTopBarPhase } from "./SessionTopBarCaptions/SessionTopBarPhase";
import { SessionTopBarStatus } from "./SessionTopBarCaptions/SessionTopBarStatus";
import { SessionTopBarTitle } from "./SessionTopBarCaptions/SessionTopBarTitle";
import type { SessionInfo } from "../../../../../../types";
import { useIdentityLayout } from "./SessionTopBarCaptions/useIdentityLayout";

const columnSx = {
	display: "flex",
	flexDirection: "column",
	flexGrow: 1,
	flexShrink: 1,
	flexBasis: 0,
	overflow: "hidden",
} as const;

const rowSx = {
	display: "flex",
	alignItems: "center",
	alignSelf: "flex-start",
	gap: 1,
} as const;

export function SessionTopBarCaptions({
	session,
	minWidth,
	budget,
	onIdentityWidth,
}: {
	session: SessionInfo;
	minWidth: number;
	budget: number | null;
	onIdentityWidth: (width: number) => void;
}) {
	const rowRef = useRef<HTMLDivElement>(null);
	const { width, collapsed } = useIdentityLayout(rowRef, budget);

	useEffect(() => onIdentityWidth(width), [width, onIdentityWidth]);

	return (
		<Box sx={{ ...columnSx, minWidth: `${minWidth}px` }}>
			<Box ref={rowRef} sx={rowSx}>
				<SessionTopBarIds session={session} collapsed={collapsed} />
				<SessionTopBarStatus session={session} />
			</Box>
			<SessionTopBarTitle session={session} />
			<SessionTopBarPhase session={session} />
		</Box>
	);
}
