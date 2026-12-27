import { extensionStorage } from "../sendToAssist/extensionStorage";
import { SCREENSHOTS_ALLOWED_KEY } from "./types";

/** When the user let assist take screenshots, which holding every site in Firefox never stands in for. */
export async function screenshotsAllowedAt(): Promise<number | undefined> {
	const stored = await extensionStorage()
		?.get(SCREENSHOTS_ALLOWED_KEY)
		.catch(() => undefined);
	const time = stored?.[SCREENSHOTS_ALLOWED_KEY];
	return typeof time === "number" ? time : undefined;
}

export async function setScreenshotsAllowedAt(
	time: number | undefined,
): Promise<void> {
	await extensionStorage()?.set({ [SCREENSHOTS_ALLOWED_KEY]: time ?? null });
}
