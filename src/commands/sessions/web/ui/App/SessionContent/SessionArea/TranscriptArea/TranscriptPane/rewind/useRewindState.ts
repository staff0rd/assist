import { useCallback, useState } from "react";
import type { RewindReply } from "../../useRewindMessage";
import { useEscapeToCancel } from "./useEscapeToCancel";

type Confirming = { key: string; busy: boolean; error?: string };

export function useRewindState(
	onRewind?: (rewindTo: string) => Promise<RewindReply>,
) {
	const [confirming, setConfirming] = useState<Confirming | null>(null);
	const cancel = useCallback(() => setConfirming(null), []);
	useEscapeToCancel(confirming !== null, cancel);
	const confirm = (rewindTo: string) => {
		if (!onRewind || !confirming) return;
		const { key } = confirming;
		setConfirming({ key, busy: true });
		void onRewind(rewindTo).then((reply) =>
			setConfirming((current) =>
				reply.ok || current?.key !== key
					? null
					: { key, busy: false, error: reply.reason ?? "unknown error" },
			),
		);
	};
	return {
		confirming,
		open: (key: string) => setConfirming({ key, busy: false }),
		cancel,
		confirm,
	};
}
