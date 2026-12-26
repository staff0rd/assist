import { errorMessage } from "./errorMessage";

/** Prepares for the browser to open a window, which on macOS takes keyboard focus. */
export async function prepareToOpen(
	prepare?: () => Promise<void>,
): Promise<boolean> {
	if (!prepare) return false;
	try {
		await prepare();
		return true;
	} catch (error) {
		console.log(
			`browser link: could not prepare for a new window: ${errorMessage(error)}`,
		);
		return false;
	}
}
