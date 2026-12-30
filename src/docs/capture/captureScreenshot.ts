import { join } from "node:path";
import type { Browser, BrowserContext, Page } from "playwright";
import type { DocsScreenshot } from "../docsPageSchema";
import { docsPaths } from "../docsPaths";
import { screenshotVariants } from "../screenshotVariants";
import type { CaptureHome } from "./createCaptureHome";
import { openExtensionPage } from "./openExtensionPage";
import { openGithubPage } from "./openGithubPage";
import { openGmailPage } from "./openGmailPage";
import { saveScreenshot } from "./saveScreenshot";
import { framePhoneScreenshot } from "./framePhoneScreenshot";
import { newCaptureContext } from "./newCaptureContext";
import { runCaptureActions } from "./runCaptureActions";
import { routeApiStubs } from "./routeApiStubs";

async function openPage(
	context: BrowserContext,
	baseUrl: string,
	screenshot: DocsScreenshot,
): Promise<Page> {
	if (screenshot.url) return openGithubPage(context, screenshot.url);
	if (screenshot.extensionPage)
		return openExtensionPage(
			context,
			screenshot.extensionPage,
			screenshot.scriptAllowances,
		);
	if (screenshot.gmailPage) return openGmailPage(context, screenshot.gmailPage);
	const page = await context.newPage();
	await page.goto(`${baseUrl}${screenshot.route}`, { waitUntil: "load" });
	return page;
}

export async function captureScreenshot(
	browser: Browser,
	baseUrl: string,
	screenshot: DocsScreenshot,
	apiStubs: ReadonlyMap<string, unknown>,
	capture?: CaptureHome,
): Promise<string[]> {
	const written: string[] = [];
	for (const variant of screenshotVariants(screenshot)) {
		const context = await newCaptureContext(
			browser,
			baseUrl,
			screenshot,
			variant.theme,
		);
		await routeApiStubs(context, apiStubs);
		const page = await openPage(context, baseUrl, screenshot);
		await runCaptureActions(page, context, screenshot, variant.file, capture);
		const path = join(docsPaths.screenshotsDir, variant.file);
		if (screenshot.phone) await framePhoneScreenshot(page, variant.theme, path);
		else await saveScreenshot(page, screenshot, path);
		await context.close();
		written.push(variant.file);
	}
	return written;
}
