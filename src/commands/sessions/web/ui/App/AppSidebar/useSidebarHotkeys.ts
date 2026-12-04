import type { SessionInfo, SidebarTab } from "../../types";
import type { useSessionSocket } from "../../useSessionSocket";
import { useJumpToNextWaiting } from "./useJumpToNextWaiting";
import { useRegionFocusHotkeys } from "./useRegionFocusHotkeys";

export function useSidebarHotkeys(
	socket: ReturnType<typeof useSessionSocket>,
	sessions: SessionInfo[],
	tab: SidebarTab,
	onSelect: (id: string) => void,
	onTabChange: (tab: SidebarTab) => void,
) {
	useJumpToNextWaiting({
		sessions,
		activeId: socket.activeId,
		tab,
		onSelect,
		onTabChange,
	});
	useRegionFocusHotkeys({
		sessions: socket.sessions,
		activeId: socket.activeId,
		tab,
		onTabChange,
	});
}
