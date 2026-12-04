import { useCallback, useMemo, useState } from "react";

export type WrapUpRun = { ids: string[]; startedAt: number };

type Runs = Record<string, WrapUpRun>;

const storageKey = "assist.wrapUpRuns";

function loadRuns(): Runs {
	try {
		const raw = sessionStorage.getItem(storageKey);
		return raw ? (JSON.parse(raw) as Runs) : {};
	} catch {
		return {};
	}
}

function saveRuns(runs: Runs): void {
	try {
		sessionStorage.setItem(storageKey, JSON.stringify(runs));
	} catch {}
}

/* why: closed sessions vanish from the session list, so the closed count in
 * a group's tally comes from remembering who took part in its wrap-up. */
export function useWrapUpRuns(
	send: (sessionIds: string[], note: string) => void,
) {
	const [runs, setRuns] = useState<Runs>(loadRuns);
	const update = useCallback((next: (prev: Runs) => Runs) => {
		setRuns((prev) => {
			const updated = next(prev);
			saveRuns(updated);
			return updated;
		});
	}, []);
	const start = useCallback(
		(groupKey: string, sessionIds: string[], note: string) => {
			update((prev) => ({
				...prev,
				[groupKey]: { ids: sessionIds, startedAt: Date.now() },
			}));
			send(sessionIds, note);
		},
		[send, update],
	);
	const end = useCallback(
		(groupKey: string) =>
			update((prev) => {
				if (!(groupKey in prev)) return prev;
				const { [groupKey]: _, ...rest } = prev;
				return rest;
			}),
		[update],
	);
	return useMemo(() => ({ runs, start, end }), [runs, start, end]);
}
