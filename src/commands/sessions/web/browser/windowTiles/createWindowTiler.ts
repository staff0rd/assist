import { createCloseChecks } from "./createCloseChecks";
import { tileDesktop } from "./tileDesktop";
import type { TrackedWindow, WindowTilerParts } from "./types";

const CLOSE_CHECKS_MS = [300, 2_000];

export function createWindowTiler(parts: WindowTilerParts) {
	const { readDesktop, tracked } = parts;
	let lastTurn: Promise<unknown> = Promise.resolve();

	function inTurn<T>(work: () => Promise<T>): Promise<T> {
		const turn = lastTurn.then(work);
		lastTurn = turn.catch(() => undefined);
		return turn;
	}

	async function tileIfOneClosed(): Promise<boolean> {
		const windows = tracked.load();
		if (!windows.length) return true;
		const desktop = await readDesktop();
		const isOpen = ({ hwnd, pid }: TrackedWindow) =>
			desktop.windowsFrontToBack.some((w) => w.hwnd === hwnd && w.pid === pid);
		if (windows.filter(({ assist }) => !assist).every(isOpen)) return false;
		await tileDesktop(desktop, parts);
		return true;
	}

	const checkForClosed = createCloseChecks(CLOSE_CHECKS_MS, () =>
		inTurn(tileIfOneClosed),
	);

	return {
		opened: (marker: string): Promise<void> =>
			inTurn(async () => {
				const desktop = await readDesktop(marker);
				if (!desktop.openedHwnd)
					throw new Error("no Firefox window has the marked title");
				await tileDesktop(desktop, parts);
			}),
		mayHaveClosed(): void {
			if (tracked.load().length) checkForClosed();
		},
	};
}
