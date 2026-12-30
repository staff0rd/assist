import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { BrowserContext, Page } from "playwright";
import { docsPaths } from "../docsPaths";
import { stubExtensionApi } from "./stubExtensionApi";

export async function openGmailPage(
	context: BrowserContext,
	name: string,
): Promise<Page> {
	await stubExtensionApi(context);
	await context.route("https://mail.google.com/**", (route) =>
		route.fulfill({
			contentType: "text/html",
			body: readFileSync(
				join(docsPaths.captureScripts, "..", "gmail", `${name}.html`),
				"utf8",
			),
		}),
	);
	const page = await context.newPage();
	await page.goto("https://mail.google.com/mail/u/0/", { waitUntil: "load" });
	await page.addScriptTag({
		path: join(docsPaths.extensionDir, "content.js"),
	});
	return page;
}
