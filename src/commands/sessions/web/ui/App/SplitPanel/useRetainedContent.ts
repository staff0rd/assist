import {
	type ReactNode,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";

/** Keeps the last content rendered while the panel slides out. */
export function useRetainedContent(content: ReactNode) {
	const open = content !== null && content !== undefined;
	const last = useRef<ReactNode>(content);
	const [exited, setExited] = useState(!open);
	if (open) last.current = content;

	useEffect(() => {
		if (open) setExited(false);
	}, [open]);

	const onExited = useCallback(() => setExited(true), []);

	const rendered = open ? content : exited ? null : last.current;
	return { open, rendered, onExited };
}
