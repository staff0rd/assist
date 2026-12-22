import ButtonBase from "@mui/material/ButtonBase";
import { CardBody } from "./SessionCard/CardBody";
import { CardHeader } from "./SessionCard/CardHeader";
import { displayStatus } from "../../displayStatus";
import { contextUsageKeys } from "./SessionCard/contextUsageKeys";
import { sessionCardSx } from "./SessionCard/sessionCardSx";
import type { SessionControlHandlers, SessionInfo } from "../../types";
import { ApiNodeContext } from "../../useApiNode";
import { transferIndicator } from "../../transfer/transferIndicator";

export function SessionCard({
	session,
	active,
	loading,
	onClick,
	onRetry,
	onRestart,
	onStartOver,
	onDismiss,
	childDismiss,
}: {
	session: SessionInfo;
	active: boolean;
	loading: boolean;
	onClick: () => void;
} & SessionControlHandlers) {
	return (
		<ApiNodeContext.Provider value={session.node}>
			<ButtonBase
				onClick={onClick}
				onKeyDown={contextUsageKeys.cardKeyDown}
				sx={sessionCardSx(
					active,
					displayStatus(session),
					transferIndicator(session)?.tone,
					!!session.leftovers?.length,
				)}
				data-session-id={session.id}
			>
				<CardHeader
					session={session}
					loading={loading}
					onRetry={onRetry}
					onRestart={onRestart}
					onStartOver={onStartOver}
					onDismiss={onDismiss}
					childDismiss={childDismiss}
				/>
				<CardBody session={session} loading={loading} />
			</ButtonBase>
		</ApiNodeContext.Provider>
	);
}
