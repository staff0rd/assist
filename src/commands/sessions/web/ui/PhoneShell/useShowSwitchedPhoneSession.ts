import { useEffect } from "react";
import { useMatch, useNavigate } from "react-router";
import type { SessionSocket } from "../useSessionSocket";

export function useShowSwitchedPhoneSession(
	{
		switchRequest,
		clearSwitchRequest,
	}: Pick<SessionSocket, "switchRequest" | "clearSwitchRequest">,
	closeSheets: () => void,
): void {
	const openId = useMatch("/session/:id")?.params.id;
	const navigate = useNavigate();
	useEffect(() => {
		if (!switchRequest) return;
		closeSheets();
		if (switchRequest !== openId) navigate(`/session/${switchRequest}`);
		clearSwitchRequest();
	}, [switchRequest, clearSwitchRequest, openId, navigate, closeSheets]);
}
