import { useCallback, useEffect, useRef } from "react";

const RELEASED = ["pointerup", "pointercancel"] as const;

/** Runs something now, or once the pointer that is down is released, so rows
 * do not shift between a press and the click it makes. */
export function useAfterPress() {
	const pressed = useRef(false);

	useEffect(() => {
		const stop = new AbortController();
		const on = { capture: true, signal: stop.signal };
		const set = (value: boolean) => () => {
			pressed.current = value;
		};
		globalThis.addEventListener("pointerdown", set(true), on);
		for (const type of RELEASED)
			globalThis.addEventListener(type, set(false), on);
		return () => stop.abort();
	}, []);

	return useCallback((run: () => void) => {
		if (!pressed.current) {
			run();
			return;
		}
		const stop = new AbortController();
		const release = () => {
			stop.abort();
			setTimeout(run);
		};
		for (const type of RELEASED)
			globalThis.addEventListener(type, release, { signal: stop.signal });
	}, []);
}
