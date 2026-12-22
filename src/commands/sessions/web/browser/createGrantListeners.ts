import type { GrantProgress } from "../../../extension/browserLink/types";

/** `id` names the relay request that waits on the prompt. */
export type OnGrant = (progress: GrantProgress & { id: string }) => void;

export function createGrantListeners() {
	const listeners = new Map<string, OnGrant>();
	return {
		listen(id: string, onGrant: OnGrant | undefined): void {
			if (onGrant) listeners.set(id, onGrant);
		},
		tell(id: string, progress: GrantProgress): void {
			listeners.get(id)?.({ ...progress, id });
		},
		forget(id: string): void {
			listeners.delete(id);
		},
	};
}
