import Box from "@mui/material/Box";
import { StarredSessionsProvider } from "./App/useStarredSessions";
import { PhoneAutopilotProvider } from "./PhoneShell/PhoneAutopilot/PhoneAutopilotProvider";
import { PhoneActionsLayer } from "./PhoneShell/PhoneActions/PhoneActionsLayer";
import { PhoneNodesSheet } from "./PhoneShell/PhoneNodesSheet";
import { usePhoneNodeUpdates } from "./PhoneShell/PhoneNodeUpdates/usePhoneNodeUpdates";
import { PhoneNewSessionSheet } from "./PhoneShell/PhoneNewSession/PhoneNewSessionSheet";
import { phoneShellSx } from "./PhoneShell/phoneShellSx";
import { PhoneNavStack } from "./PhoneShell/PhoneNavStack";
import { useHealthRecheck } from "./PhoneShell/useHealthRecheck";
import { useKeyboardViewport } from "./PhoneShell/useKeyboardViewport";
import { usePhoneShellSheets } from "./PhoneShell/usePhoneShellSheets";
import { useSessionSocket } from "./useSessionSocket";

export function PhoneShell() {
	const socket = useSessionSocket();
	const viewport = useKeyboardViewport();
	const { nodes, newSession } = usePhoneShellSheets(socket);
	useHealthRecheck(socket.reconnecting);
	const updates = usePhoneNodeUpdates(
		socket.nodeSelection,
		socket.reconnecting,
	);

	return (
		<Box
			sx={phoneShellSx}
			style={{ top: viewport.offsetTop, height: viewport.height }}
			data-testid="phone-shell"
		>
			<StarredSessionsProvider
				sessions={socket.sessions}
				setSessionStarred={socket.setStarred}
			>
				<PhoneActionsLayer socket={socket}>
					<PhoneAutopilotProvider socket={socket}>
						<PhoneNavStack
							socket={socket}
							keyboardOpen={viewport.keyboardOpen}
							onOpenNodes={nodes.openList}
							onNewSession={newSession.show}
						/>
					</PhoneAutopilotProvider>
				</PhoneActionsLayer>
			</StarredSessionsProvider>
			<PhoneNewSessionSheet
				open={newSession.open}
				opens={newSession.opens}
				onClose={newSession.close}
				socket={socket}
			/>
			<PhoneNodesSheet
				view={nodes.view}
				onView={nodes.setView}
				status={socket}
				updates={updates}
			/>
		</Box>
	);
}
