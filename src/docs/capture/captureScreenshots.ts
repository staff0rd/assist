import { chromium } from "playwright";
import type { DocsScreenshot } from "../docsPageSchema";
import { docsPaths } from "../docsPaths";
import type { CaptureScenes } from "../loadCaptureScenes";
import { captureOneScreenshot } from "./captureOneScreenshot";
import { closePreviews } from "./closePreviews";
import { renderSocialCard, socialCardSource } from "./renderSocialCard";
import type { CaptureHome } from "./createCaptureHome";
import { sessionStateTracker } from "./sessionStateTracker";

export async function captureScreenshots(
	capture: CaptureHome,
	url: string,
	screenshots: DocsScreenshot[],
	scenes: CaptureScenes,
): Promise<void> {
	const browser = await chromium.launch();
	const run = {
		browser,
		capture,
		url,
		scenes,
		enterState: sessionStateTracker(capture),
	};
	const failed: string[] = [];
	try {
		for (const screenshot of screenshots) {
			try {
				const files = await captureOneScreenshot(run, screenshot);
				console.log(`Captured ${files.join(", ")}`);
			} catch (error) {
				failed.push(screenshot.file);
				console.error(`Failed ${screenshot.file}: ${String(error)}`);
			}
		}
		if (screenshots.some((s) => s.file === socialCardSource)) {
			await renderSocialCard(browser);
			console.log(`Rendered ${docsPaths.socialCard}`);
		}
	} finally {
		closePreviews(capture);
		await browser.close();
	}
	if (failed.length > 0)
		throw new Error(`Failed to capture ${failed.join(", ")}`);
}
