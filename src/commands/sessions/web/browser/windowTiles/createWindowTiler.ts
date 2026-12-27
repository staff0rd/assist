import { createCloseChecks } from "./createCloseChecks";
import { makeRoom } from "./makeRoom";
import { noteUse } from "./noteUse";
import { tileDesktop } from "./tileDesktop";
import { tileIfOneClosed } from "./tileIfOneClosed";
import type { WindowTilerParts } from "./types";

const CLOSE_CHECKS_MS = [300, 2_000];

export function createWindowTiler(parts: WindowTilerParts) {
	const { readDesktop, endedOwners, tracked } = parts;
	let lastTurn: Promise<unknown> = Promise.resolve();

	function inTurn<T>(work: () => Promise<T>): Promise<T> {
		const turn = lastTurn.then(work);
		lastTurn = turn.catch(() => undefined);
		return turn;
	}

	const checkForClosed = createCloseChecks(CLOSE_CHECKS_MS, () =>
		inTurn(() => tileIfOneClosed(parts)),
	);

	const ownersOfOpenWindows = () =>
		tracked.load().flatMap(({ owner }) => owner ?? []);

	return {
		opened: (marker: string, owner: string): Promise<void> =>
			inTurn(async () => {
				const [desktop, ended] = await Promise.all([
					readDesktop(marker),
					endedOwners(ownersOfOpenWindows()),
				]);
				if (!desktop.openedHwnd)
					throw new Error("no Firefox window has the marked title");
				await tileDesktop(desktop, parts, { owner, at: Date.now(), ended });
			}),
		used(owner: string): Promise<void> {
			const at = Date.now();
			return inTurn(async () => noteUse(tracked, owner, at));
		},
		makeRoom: (owner?: string): Promise<void> =>
			inTurn(() => makeRoom(parts, owner)),
		mayHaveClosed(): void {
			if (tracked.load().length) checkForClosed();
		},
	};
}
