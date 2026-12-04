import type { ReactNode } from "react";
import { ErrorSnackbar } from "../../../../../../ErrorSnackbar";
import type { RewindReply } from "../../useRewindMessage";
import type { groupToolRuns } from "../groupToolRuns";
import { RewindConfirmStrip } from "./RewindConfirmStrip";
import { RewindRowAction } from "./RewindRowAction";
import { rewindableKeys } from "./rewindableKeys";
import { useRewindState } from "./useRewindState";

type Item = ReturnType<typeof groupToolRuns>[number];
export type OnRewind = (rewindTo: string) => Promise<RewindReply>;

export function useRewindConfirm(items: Item[], onRewind?: OnRewind) {
	const { confirming, error, clearError, open, cancel, confirm } =
		useRewindState(onRewind);
	const rewindable = onRewind ? rewindableKeys(items) : new Map();
	const at = items.findIndex(
		(item) => item.kind === "message" && item.message.key === confirming?.key,
	);
	return {
		action: (key: string): ReactNode =>
			rewindable.has(key) ? (
				<RewindRowAction onClick={() => open(key)} />
			) : undefined,
		strip: (key: string): ReactNode => {
			const rewindTo = rewindable.get(key);
			if (!rewindTo || confirming?.key !== key) return undefined;
			return (
				<RewindConfirmStrip
					later={items.length - at - 1}
					busy={confirming.busy}
					onCancel={cancel}
					onConfirm={() => confirm(rewindTo)}
				/>
			);
		},
		toast: <ErrorSnackbar error={error} onClose={clearError} />,
		doomed: (index: number): boolean => at !== -1 && index >= at,
	};
}
