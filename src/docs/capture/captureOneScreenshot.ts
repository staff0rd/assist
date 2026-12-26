import type { Browser } from "playwright";
import type { CaptureSetupStep } from "../captureSetupStepSchema";
import type { DocsScreenshot } from "../docsPageSchema";
import type { CaptureScenes } from "../loadCaptureScenes";
import { captureDocsPage } from "./captureDocsPage";
import { captureScreenshot } from "./captureScreenshot";
import type { CaptureHome } from "./createCaptureHome";

type CaptureRun = {
	browser: Browser;
	capture: CaptureHome;
	url: string;
	scenes: CaptureScenes;
	enterState: (steps: CaptureSetupStep[]) => Promise<void>;
};

function setupSteps(
	screenshot: DocsScreenshot,
	scenes: CaptureScenes,
): CaptureSetupStep[] {
	const scene = screenshot.scene ? (scenes[screenshot.scene] ?? []) : [];
	return [...scene, ...(screenshot.setup ?? [])];
}

export async function captureOneScreenshot(
	run: CaptureRun,
	screenshot: DocsScreenshot,
): Promise<string[]> {
	if (screenshot.docsPage !== undefined)
		return captureDocsPage(run.browser, {
			...screenshot,
			docsPage: screenshot.docsPage,
		});
	await run.enterState(setupSteps(screenshot, run.scenes));
	return captureScreenshot(
		run.browser,
		run.url,
		screenshot,
		run.capture.apiStubs,
		run.capture,
	);
}
