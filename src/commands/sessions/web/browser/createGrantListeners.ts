import type { GrantProgress } from "../../../extension/browserLink/types";

export type OnGrant = (progress: GrantProgress) => void;

export function createGrantListeners() {
	const listeners = new Map<string, OnGrant>();
	return {
		listen(id: string, onGrant: OnGrant | undefined): void {
			if (onGrant) listeners.set(id, onGrant);
		},
		tell(id: string, progress: GrantProgress): void {
			listeners.get(id)?.(progress);
		},
		forget(id: string): void {
			listeners.delete(id);
		},
	};
}
