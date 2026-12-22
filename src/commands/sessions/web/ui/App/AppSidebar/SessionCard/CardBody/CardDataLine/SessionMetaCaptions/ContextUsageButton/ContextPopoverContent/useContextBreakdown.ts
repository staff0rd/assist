import { useCallback, useEffect, useState } from "react";
import type { ContextBreakdownReply } from "../../../../../../../../../../../../shared/ContextBreakdown";
import { useReadContext } from "../../../../../../../../useReadContext";

export function useContextBreakdown(sessionId: string) {
	const readContext = useReadContext();
	const [reply, setReply] = useState<ContextBreakdownReply>();
	const [attempt, setAttempt] = useState(0);

	useEffect(() => {
		let stale = false;
		void readContext(sessionId).then((next) => {
			if (!stale) setReply(next);
		});
		return () => {
			stale = true;
		};
	}, [readContext, sessionId, attempt]);

	const refresh = useCallback(() => {
		setReply(undefined);
		setAttempt((n) => n + 1);
	}, []);

	return { reply, refresh };
}
