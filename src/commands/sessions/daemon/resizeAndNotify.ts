import { type ResizeViewer, resizeSession } from "./resizeSession";
import type { Session } from "./types";

export function resizeAndNotify(
	sessions: Map<string, Session>,
	size: { id: string; cols: number; rows: number },
	notify: () => void,
	viewer?: ResizeViewer,
): void {
	const { id, cols, rows } = size;
	const s = sessions.get(id);
	const before = `${s?.cols}x${s?.rows}`;
	resizeSession(sessions, id, cols, rows, { ...viewer, onClaim: notify });
	if (s && `${s.cols}x${s.rows}` !== before) notify();
}
