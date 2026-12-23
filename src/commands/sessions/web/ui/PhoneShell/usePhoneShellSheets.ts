import { useCallback } from "react";
import type { SessionSocket } from "../useSessionSocket";
import { useNewSessionSheet } from "./PhoneNewSession/useNewSessionSheet";
import { usePhoneNodesSheet } from "./usePhoneNodesSheet";
import { useShowSwitchedPhoneSession } from "./useShowSwitchedPhoneSession";

export function usePhoneShellSheets(socket: SessionSocket) {
	const nodes = usePhoneNodesSheet();
	const newSession = useNewSessionSheet();
	const { close: closeNewSession } = newSession;
	const { setView: setNodesView } = nodes;
	const closeAll = useCallback(() => {
		closeNewSession();
		setNodesView(null);
	}, [closeNewSession, setNodesView]);
	useShowSwitchedPhoneSession(socket, closeAll);
	return { nodes, newSession };
}
