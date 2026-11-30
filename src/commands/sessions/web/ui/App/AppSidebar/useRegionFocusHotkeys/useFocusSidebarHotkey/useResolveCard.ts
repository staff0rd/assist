import { useCallback } from "react";
import type { SessionInfo } from "../../../../types";
import type { Region } from "../../../focusRegion";
import { sessionRegion } from "../../../sessionRegion";
import { sidebarCardRegion } from "./sidebarCardRegion";
import { useLastActiveId } from "./useLastActiveId";

export function useResolveCard(
	onBacklog: boolean,
	sessions: SessionInfo[],
	activeId: string | null,
	showSessions: () => void,
): () => Region | null {
	const lastActiveId = useLastActiveId(activeId);
	return useCallback((): Region | null => {
		if (onBacklog) {
			const id = lastActiveId.current;
			return sidebarCardRegion(sessions.some((s) => s.id === id) ? id : null);
		}
		if (!activeId) return null;
		showSessions();
		return sessionRegion("card", activeId);
	}, [onBacklog, lastActiveId, sessions, activeId, showSessions]);
}
