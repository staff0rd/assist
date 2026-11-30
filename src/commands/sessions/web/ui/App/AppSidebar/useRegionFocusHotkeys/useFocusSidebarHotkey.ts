import { useCallback } from "react";
import { useLocation } from "react-router";
import type { SessionInfo, SidebarTab } from "../../../types";
import { useCaptureHotkey } from "../../useCaptureHotkey";
import { useShortcut } from "../../useShortcut";
import { useDiffPanels } from "../../useDiffPanels";
import { useSidebarCollapsedContext } from "../../useSidebarCollapsedContext";
import { focusRegion } from "../../focusRegion";
import { toggleWidthOnFocusedCard } from "./useFocusSidebarHotkey/toggleWidthOnFocusedCard";
import { useResolveCard } from "./useFocusSidebarHotkey/useResolveCard";

export function useFocusSidebarHotkey({
	sessions,
	activeId,
	tab,
	onTabChange,
	showSessions,
	ringColor,
}: {
	sessions: SessionInfo[];
	activeId: string | null;
	tab: SidebarTab;
	onTabChange: (tab: SidebarTab) => void;
	showSessions: () => void;
	ringColor: string;
}): void {
	const { collapsed, onToggleCollapsed } = useSidebarCollapsedContext();
	const diffPanels = useDiffPanels();
	const onBacklog = useLocation().pathname.startsWith("/backlog");
	const resolveCard = useResolveCard(
		onBacklog,
		sessions,
		activeId,
		showSessions,
	);

	useCaptureHotkey(
		useShortcut("focusSidebar").matches,
		useCallback(() => {
			if (
				!onBacklog &&
				toggleWidthOnFocusedCard(sessions, activeId, diffPanels)
			)
				return;
			const card = resolveCard();
			if (!card) return;
			if (collapsed) onToggleCollapsed();
			if (tab !== "active") onTabChange("active");
			focusRegion(card, ringColor);
		}, [
			onBacklog,
			activeId,
			sessions,
			diffPanels,
			resolveCard,
			collapsed,
			onToggleCollapsed,
			tab,
			onTabChange,
			ringColor,
		]),
	);
}
