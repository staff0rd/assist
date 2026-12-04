import { useCallback, useState } from "react";
import type { RewindReply } from "../../useRewindMessage";
import { useEscapeToCancel } from "./useEscapeToCancel";

type Confirming = { key: string; busy: boolean };

export function useRewindState(
	onRewind?: (rewindTo: string) => Promise<RewindReply>,
) {
	const [confirming, setConfirming] = useState<Confirming | null>(null);
	const [error, setError] = useState<string | null>(null);
	const cancel = useCallback(() => setConfirming(null), []);
	const clearError = useCallback(() => setError(null), []);
	useEscapeToCancel(confirming !== null, cancel);
	const confirm = (rewindTo: string) => {
		if (!onRewind || !confirming) return;
		const { key } = confirming;
		setConfirming({ key, busy: true });
		void onRewind(rewindTo).then((reply) => {
			setConfirming((current) => (current?.key === key ? null : current));
			if (!reply.ok)
				setError(
					`Couldn't delete the message: ${reply.reason ?? "unknown error"}`,
				);
		});
	};
	return {
		confirming,
		error,
		clearError,
		open: (key: string) => setConfirming({ key, busy: false }),
		cancel,
		confirm,
	};
}
