import { type UIEvent, useLayoutEffect, useRef } from "react";

const STICK_THRESHOLD_PX = 8;

export function useStickToBottom<T extends HTMLElement>(content: unknown) {
	const ref = useRef<T>(null);
	const stuck = useRef(true);
	useLayoutEffect(() => {
		const el = ref.current;
		if (el && stuck.current) el.scrollTop = el.scrollHeight;
	}, [content]);
	const onScroll = (e: UIEvent<T>) => {
		const el = e.currentTarget;
		stuck.current =
			el.scrollHeight - el.scrollTop - el.clientHeight < STICK_THRESHOLD_PX;
	};
	return { ref, onScroll };
}
