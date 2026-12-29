import { existsSync } from "node:fs";
import { join } from "node:path";
import { FEED_URL } from "./constants";
import type { ImageIndex } from "./imageIndex";
import { imagesDir } from "./imagesDir";
import type { PageFailure } from "./pageFailure";

const ALLOW_SCREENSHOTS = `assist browser tabs --open ${FEED_URL} --doing "Opening Reddit" && assist browser screenshot --doing "Asking to allow screenshots"`;

export type ShownScreenshot = {
	path: string | null;
	/** Why there is no screenshot. */
	missing: string | null;
	/** Asks the user once to allow the screenshots of later failures. */
	allowCommand: string | null;
};

export type ShownFailure = Omit<PageFailure, "screenshot"> & {
	screenshot: ShownScreenshot;
};

const none = (missing: string, allowCommand: string | null = null) => ({
	path: null,
	missing,
	allowCommand,
});

function showScreenshot({ screenshot }: PageFailure): ShownScreenshot {
	if (!screenshot)
		return none("the failure was saved before screenshots were kept");
	if ("missing" in screenshot) {
		const { missing } = screenshot;
		const denied =
			missing === "screenshots were not allowed in the agent browser";
		return none(missing, denied ? ALLOW_SCREENSHOTS : null);
	}
	const path = join(imagesDir(), screenshot.file);
	if (!existsSync(path)) return none("its file is no longer there");
	return { path, missing: null, allowCommand: null };
}

/** A stored failure as it is printed, with where its screenshot is. */
export function showFailure(failure: PageFailure): ShownFailure {
	return { ...failure, screenshot: showScreenshot(failure) };
}

/** The screenshot of the page that caused a pause. */
export function showPauseScreenshot(
	{ code }: NonNullable<ImageIndex["block"]>,
	failure: PageFailure | undefined,
): ShownScreenshot {
	if (failure) return showScreenshot(failure);
	return none(
		code === "http-error" || code === "not-an-image"
			? "an image download caused the pause, not a page"
			: "the pause was saved before screenshots were kept",
	);
}
