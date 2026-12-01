import { useEffect, useRef } from "react";
import { isClientTimingEnabled } from "./isClientTimingEnabled";
import { queueClientTimingReport } from "./queueClientTimingReport";

type Pending = { key: string | undefined; startedAt: number; at: string };

function begin(key: string | undefined): Pending {
	return { key, startedAt: performance.now(), at: new Date().toISOString() };
}

export function useScreenTiming(
	screen: string,
	shown: boolean,
	key?: string,
): void {
	const pending = useRef<Pending | null>(null);
	const reportedKey = useRef<string | undefined | null>(null);
	if (pending.current === null || pending.current.key !== key)
		pending.current = begin(key);

	useEffect(() => {
		const current = pending.current;
		if (!shown || !current || !isClientTimingEnabled()) return;
		if (reportedKey.current === current.key) return;
		reportedKey.current = current.key;
		queueClientTimingReport({
			kind: "screen",
			screen,
			key: current.key,
			at: current.at,
			doneMs: Math.round(performance.now() - current.startedAt),
		});
	}, [screen, shown, key]);
}
