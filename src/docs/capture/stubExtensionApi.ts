import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { BrowserContext } from "playwright";
import { docsPaths } from "../docsPaths";
import { extensionApiStub } from "./extensionApiStub";

/** Stubs `browser.*`, with the extension's own icon, on every page of the context. */
export async function stubExtensionApi(context: BrowserContext): Promise<void> {
	const icon = readFileSync(
		join(docsPaths.extensionDir, "icons/assist-32.png"),
	);
	await context.addInitScript({
		content: extensionApiStub(
			`data:image/png;base64,${icon.toString("base64")}`,
		),
	});
}
