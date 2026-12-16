import { tmpdir } from "node:os";
import { join } from "node:path";
import type { BrowserContext, Page } from "playwright";
import type { DocsScreenshot } from "../docsPageSchema";
import { drawHighlights } from "./drawHighlights";
import { performAction } from "./performAction";

const SETTLE_MS = 750;

export async function runCaptureActions(
	page: Page,
	context: BrowserContext,
	screenshot: DocsScreenshot,
	file: string,
): Promise<void> {
	try {
		if (screenshot.waitFor) await page.waitForSelector(screenshot.waitFor);
		for (const action of screenshot.actions ?? [])
			await performAction(page, action);
		await page.waitForTimeout(SETTLE_MS);
		await drawHighlights(page, screenshot.highlight ?? []);
	} catch (error) {
		const failed = join(tmpdir(), `failed-${file}`);
		await page.screenshot({ path: failed });
		console.error(`Saved the page at the failure to ${failed}`);
		await context.close();
		throw error;
	}
}
