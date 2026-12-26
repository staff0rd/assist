import { join } from "node:path";
import type { Page } from "playwright";
import type { DocsScreenshotAction } from "../docsPageSchema";
import { docsPaths } from "../docsPaths";
import type { CaptureHome } from "./createCaptureHome";
import { dragBetween } from "./dragBetween";
import { sendCapturePin } from "./sendCapturePin";

export async function performAction(
	page: Page,
	action: DocsScreenshotAction,
	capture?: CaptureHome,
): Promise<void> {
	if ("click" in action) await page.locator(action.click).first().click();
	else if ("press" in action) await page.keyboard.press(action.press);
	else if ("down" in action) await page.keyboard.down(action.down);
	else if ("hover" in action) await page.locator(action.hover).first().hover();
	else if ("drag" in action)
		await dragBetween(page, action.drag.from, action.drag.to);
	else if ("script" in action)
		await page.addScriptTag({
			path: join(docsPaths.captureScripts, `${action.script}.js`),
		});
	else if ("wheel" in action) {
		await page.locator(action.wheel.on).first().hover();
		await page.mouse.wheel(0, action.wheel.deltaY);
	} else if ("pin" in action) await sendCapturePin(capture, action.pin);
	else await page.keyboard.type(action.type);
}
