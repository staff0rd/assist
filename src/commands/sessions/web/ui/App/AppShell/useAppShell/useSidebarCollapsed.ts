import { useCallback, useMemo, useState } from "react";
import { loadPersisted, savePersisted } from "../../loadPersisted";
import type { SidebarCollapse } from "../../useSidebarCollapsedContext";
import { useHalfScreen } from "./useSidebarCollapsed/useHalfScreen";

const KEY = "assist:sidebar-collapsed";

export function useSidebarCollapsed(): SidebarCollapse {
	const halfScreen = useHalfScreen();
	const [collapsedWhenWide, setCollapsedWhenWide] = useState(
		() => loadPersisted<true>(KEY).length > 0,
	);
	const [openedAtHalfScreen, setOpenedAtHalfScreen] = useState(false);
	if (!halfScreen && openedAtHalfScreen) setOpenedAtHalfScreen(false);

	const collapsed = halfScreen ? !openedAtHalfScreen : collapsedWhenWide;

	const onToggleCollapsed = useCallback(() => {
		if (halfScreen) {
			setOpenedAtHalfScreen((current) => !current);
			return;
		}
		setCollapsedWhenWide((current) => {
			const next = !current;
			savePersisted(KEY, next ? [true] : []);
			return next;
		});
	}, [halfScreen]);

	return useMemo(
		() => ({ collapsed, onToggleCollapsed }),
		[collapsed, onToggleCollapsed],
	);
}
