import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { BrowserContext, Page } from "playwright";
import { docsPaths } from "../docsPaths";
import { extensionApiStub } from "./extensionApiStub";

export async function openExtensionPage(
	context: BrowserContext,
	extensionPage: string,
): Promise<Page> {
	const [file, query] = extensionPage.split("?");
	const url = pathToFileURL(join(docsPaths.extensionDir, file));
	url.search = query ?? "";
	await context.addInitScript({ content: extensionApiStub("") });
	const page = await context.newPage();
	await page.goto(url.href, { waitUntil: "load" });
	return page;
}
