import type { MouseEvent } from "react";
import { isMacPlatform } from "./isMacPlatform";

export function withMacCtrlClick<E extends Element>(
	onClick: (e: MouseEvent<E>) => void,
) {
	return {
		onClick,
		onContextMenu: (e: MouseEvent<E>) => {
			if (!isMacPlatform() || !e.ctrlKey || e.button !== 0) return;
			e.preventDefault();
			onClick(e);
		},
	};
}
