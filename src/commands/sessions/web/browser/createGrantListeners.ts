import type {
	GrantProgress,
	RelayedAsk,
} from "../../../extension/browserLink/types";

type ListenToGrant = (progress: GrantProgress & { id: string }) => void;

/** `id` names the relay request that waits on the prompt. */
export type OnGrant = (
	progress: Omit<GrantProgress, "ask"> & { id: string; ask?: RelayedAsk },
) => void;

export function createGrantListeners() {
	const listeners = new Map<string, ListenToGrant>();
	const waiting = new Map<string, GrantProgress>();
	return {
		listen(id: string, onGrant: ListenToGrant): void {
			listeners.set(id, onGrant);
		},
		tell(id: string, progress: GrantProgress): void {
			if (progress.state === "waiting") waiting.set(id, progress);
			if (progress.state === "answered") waiting.delete(id);
			listeners.get(id)?.({ ...progress, id });
		},
		/** The prompt that this request waits on, if one is open. */
		waitingOn: (id: string): GrantProgress | undefined => waiting.get(id),
		forget(id: string): void {
			listeners.delete(id);
			waiting.delete(id);
		},
	};
}
