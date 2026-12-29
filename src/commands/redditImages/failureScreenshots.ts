import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
	FAILURE_FILE,
	type FailureScreenshot,
	type PageCapture,
} from "./failureScreenshot";
import type { ImageIndex } from "./imageIndex";
import { imagesDir } from "./imagesDir";
import type { PageFailure } from "./pageFailure";

function fileOf(failure?: PageFailure): string | undefined {
	const { screenshot } = failure ?? {};
	return screenshot && "file" in screenshot ? screenshot.file : undefined;
}

export const failureScreenshots = {
	/** Writes the capture of the failure at `at`, readable only by the user; returns what to record for it. */
	save(
		at: number,
		capture: PageCapture = { missing: "no page was loaded" },
	): FailureScreenshot {
		if ("missing" in capture) return capture;
		const file = `failure-${at}.png`;
		const path = join(imagesDir(), file);
		try {
			mkdirSync(imagesDir(), { recursive: true });
			// why: the mode applies only to a file that this creates
			rmSync(path, { force: true });
			writeFileSync(path, capture.png, { mode: 0o600, flag: "wx" });
			return { file };
		} catch {
			return { missing: "the image could not be saved" };
		}
	},
	/** Deletes every failure screenshot except the latest failure's and the active pause's. */
	prune({ lastFailure, block }: ImageIndex): void {
		const kept = [fileOf(lastFailure), fileOf(block?.failure)];
		try {
			for (const file of readdirSync(imagesDir()))
				if (FAILURE_FILE.test(file) && !kept.includes(file))
					rmSync(join(imagesDir(), file), { force: true });
		} catch {
			// why: the next read tries again, and this one's result must not depend on it
		}
	},
};
