import { useEffect, useRef } from "react";
import { dashboardUse } from "./dashboardUse";

export const USER_ACTIVITY_THROTTLE_MS = 15_000;

const EVENTS = [
	"pointermove",
	"pointerdown",
	"keydown",
	"wheel",
	"touchstart",
] as const;

export function useReportUserActivity(
	send: (msg: object) => void,
	viewedNodes: string[] = [],
): void {
	const nodesRef = useRef(viewedNodes);
	nodesRef.current = viewedNodes;
	useEffect(() => {
		let lastSent = Number.NEGATIVE_INFINITY;
		const onActivity = (event: Event) => {
			if (document.visibilityState !== "visible") return;
			const now = Date.now();
			// why: the pointer crossing a window on its way elsewhere is not a use of that dashboard
			const hover = event.type === "pointermove" && !document.hasFocus();
			const returned =
				!hover && (event.type === "focus" || !dashboardUse.isLastUsed());
			if (!hover) dashboardUse.markUsed(now);
			if (!returned && now - lastSent < USER_ACTIVITY_THROTTLE_MS) return;
			lastSent = now;
			const nodes = nodesRef.current;
			send({
				type: "user-activity",
				...(nodes.length > 0 && { nodes }),
				...(hover && { hover }),
			});
		};
		const options = { capture: true, passive: true };
		for (const event of EVENTS)
			document.addEventListener(event, onActivity, options);
		window.addEventListener("focus", onActivity);
		return () => {
			for (const event of EVENTS)
				document.removeEventListener(event, onActivity, options);
			window.removeEventListener("focus", onActivity);
		};
	}, [send]);
}
