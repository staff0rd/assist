import { browserApi } from "../browserLink/browserApi";
import {
	screenshotsAllowedAt,
	setScreenshotsAllowedAt,
} from "./screenshotsAllowedAt";
import { SCREENSHOTS_ALLOWED_KEY } from "./types";

/** Shows in assist options whether agents may take screenshots, and takes that back. */
export async function attachScreenshotsGrant(
	root: ParentNode = document,
): Promise<void> {
	const status = root.querySelector<HTMLElement>("[data-screenshots-status]");
	const remove = root.querySelector<HTMLButtonElement>(
		"[data-remove-screenshots]",
	);
	if (!status || !remove) return;
	const show = async () => {
		const allowed = (await screenshotsAllowedAt()) !== undefined;
		status.textContent = allowed
			? "Allowed"
			: "Not allowed yet. The first screenshot asks you.";
		remove.hidden = !allowed;
	};
	remove.addEventListener(
		"click",
		() => void setScreenshotsAllowedAt(undefined).finally(show),
	);
	browserApi()?.storage?.onChanged.addListener((changes) => {
		if (SCREENSHOTS_ALLOWED_KEY in changes) void show();
	});
	await show();
}
