import type { Terminal } from "@xterm/xterm";
import { type RefObject, useEffect } from "react";
import { registerHiddenBelow } from "../PhoneAskSheet/hiddenBelow";
import { cellHeight } from "./scrollPhoneTerminal";

function scrollbackBelow(el: HTMLElement, term: Terminal): number {
	const { viewportY, baseY } = term.buffer.active;
	return Math.max(0, baseY - viewportY) * cellHeight(el, term);
}

// why: xterm scrolls its scrollback without native scroll events, so the ask sheet would never see the reader move through it
export function useScrollbackExtent(
	scrollRef: RefObject<HTMLElement | null>,
	termRef: RefObject<Terminal | null>,
	sessionId: string,
): void {
	useEffect(() => {
		const el = scrollRef.current;
		const term = termRef.current;
		if (!el || !term) return;
		const unregister = registerHiddenBelow(el, () => scrollbackBelow(el, term));
		const scrolled = term.onScroll(() => el.dispatchEvent(new Event("scroll")));
		return () => {
			scrolled.dispose();
			unregister();
		};
	}, [scrollRef, termRef, sessionId]);
}
