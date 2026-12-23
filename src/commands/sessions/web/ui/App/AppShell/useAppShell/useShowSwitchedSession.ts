import { useEffect } from "react";
import { useLocation } from "react-router";
import { useActivateSession } from "../../../useActivateSession";
import type { SessionSocket } from "../../../useSessionSocket";

export function useShowSwitchedSession({
	switchRequest,
	clearSwitchRequest,
	selectSession,
}: Pick<
	SessionSocket,
	"switchRequest" | "clearSwitchRequest" | "selectSession"
>): void {
	const { pathname } = useLocation();
	const activateSession = useActivateSession(selectSession);
	useEffect(() => {
		if (!switchRequest) return;
		if (pathname !== "/sessions") return activateSession(switchRequest);
		selectSession(switchRequest);
		// why: cleared only on the sessions page, where the card board's own effect has already run (children first) and opened the card
		clearSwitchRequest();
	}, [
		switchRequest,
		pathname,
		activateSession,
		selectSession,
		clearSwitchRequest,
	]);
}
