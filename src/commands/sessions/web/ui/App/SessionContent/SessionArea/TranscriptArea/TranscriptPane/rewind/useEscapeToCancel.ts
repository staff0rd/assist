import { useEffect } from "react";

export function useEscapeToCancel(active: boolean, cancel: () => void): void {
	useEffect(() => {
		if (!active) return;
		const onKey = (event: KeyboardEvent) => {
			if (event.key === "Escape") cancel();
		};
		document.addEventListener("keydown", onKey);
		return () => document.removeEventListener("keydown", onKey);
	}, [active, cancel]);
}
