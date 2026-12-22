import type { RaiseOffer } from "../../../extension/browserLink/types";

export type RaiseMarkedWindow = (marker: string) => Promise<void>;

const markerFor = (id: string) => `assist-${id.slice(0, 8)} `;

export function createWindowRaises(raiseMarked?: RaiseMarkedWindow) {
	let shown: { browserId: string; windowId: number } | undefined;

	return {
		offer(browserId: string, id: string): RaiseOffer | undefined {
			if (!raiseMarked) return undefined;
			return {
				marker: markerFor(id),
				shownWindowId:
					shown?.browserId === browserId ? shown.windowId : undefined,
			};
		},
		async raise(
			browserId: string,
			id: string,
			windowId: number,
		): Promise<void> {
			shown = { browserId, windowId };
			try {
				await raiseMarked?.(markerFor(id));
			} catch (error) {
				console.log(
					`browser link: could not bring window ${windowId} forward: ${error instanceof Error ? error.message : String(error)}`,
				);
			}
		},
	};
}
