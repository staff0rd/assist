import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { BrowserContext, Page } from "playwright";
import { docsPaths } from "../docsPaths";
import { extensionApiStub } from "./extensionApiStub";

function storedAllowances(minutesByHost: Record<string, number>) {
	return {
		browserRunAllowances: Object.fromEntries(
			Object.entries(minutesByHost).map(([host, minutes]) => [
				host,
				Date.now() + minutes * 60_000,
			]),
		),
	};
}

export async function openExtensionPage(
	context: BrowserContext,
	extensionPage: string,
	scriptAllowances: Record<string, number> = {},
): Promise<Page> {
	const [file, query] = extensionPage.split("?");
	const url = pathToFileURL(join(docsPaths.extensionDir, file));
	url.search = query ?? "";
	await context.addInitScript({
		content: extensionApiStub("", storedAllowances(scriptAllowances)),
	});
	const page = await context.newPage();
	await page.goto(url.href, { waitUntil: "load" });
	return page;
}
