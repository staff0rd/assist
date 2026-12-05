import { useTheme } from "@mui/material/styles";
import { type RefObject, useEffect, useRef } from "react";
import { createTug } from "./createTug";
import type { PullStore } from "./createPullStore";
import { transcriptAtBottom } from "./transcriptAtBottom";

const passive = { passive: true } as const;
const LINE_PX = 16;

function wheelPixels(e: WheelEvent) {
	return e.deltaMode === WheelEvent.DOM_DELTA_LINE
		? e.deltaY * LINE_PX
		: e.deltaY;
}

export function useTugToExpand(
	ref: RefObject<HTMLElement | null>,
	ask: { collapsed: boolean; onExpand: () => void },
	pull: PullStore,
) {
	const config = useTheme().tokens.motion.tug;
	const latest = useRef(ask);
	latest.current = ask;
	const { collapsed } = ask;
	useEffect(() => {
		const el = ref.current;
		if (!el || !collapsed) return;
		const tug = createTug(config, {
			setPull: pull.set,
			expand: () => latest.current.onExpand(),
		});
		const onMove = (e: TouchEvent) => {
			const touch = e.touches[0];
			if (touch) tug.touchMove(touch.clientY, transcriptAtBottom(e.target, el));
		};
		const onWheel = (e: WheelEvent) =>
			tug.wheel(wheelPixels(e), transcriptAtBottom(e.target, el));
		el.addEventListener("touchstart", tug.touchStart, passive);
		el.addEventListener("touchmove", onMove, passive);
		el.addEventListener("touchend", tug.touchEnd, passive);
		el.addEventListener("touchcancel", tug.cancel, passive);
		el.addEventListener("wheel", onWheel, passive);
		return () => {
			tug.cancel();
			el.removeEventListener("touchstart", tug.touchStart);
			el.removeEventListener("touchmove", onMove);
			el.removeEventListener("touchend", tug.touchEnd);
			el.removeEventListener("touchcancel", tug.cancel);
			el.removeEventListener("wheel", onWheel);
		};
	}, [ref, collapsed, config, pull]);
}
