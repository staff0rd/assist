import { errorMessage } from "./errorMessage";

export type WindowTiler = {
	opened: (marker: string) => Promise<void>;
	mayHaveClosed: () => void;
};

export async function tileOpenedWindow(
	tiler: WindowTiler | undefined,
	marker: string,
	windowId: number,
): Promise<boolean> {
	if (!tiler) return false;
	try {
		await tiler.opened(marker);
		return true;
	} catch (error) {
		console.log(
			`browser link: could not tile window ${windowId}: ${errorMessage(error)}`,
		);
		return false;
	}
}
