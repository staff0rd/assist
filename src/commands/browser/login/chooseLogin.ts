import { detectPlatform } from "../../../lib/detectPlatform";
import { loadConfig } from "../../../shared/loadConfig";
import type { TabLogin } from "../../extension/browserLink/types";
import { type BrowserTarget, requestBrowser } from "../requestBrowser";
import { createOpRunner } from "../signin/createOpRunner";
import { configuredLogin } from "./configuredLogin";
import { loginItemId } from "./loginItemId";
import { updateExtensionHint } from "./updateExtensionHint";

async function requireContainers(target: BrowserTarget): Promise<void> {
	const reply = await requestBrowser(target, { op: "tabs", action: "list" });
	if (!reply.ok) throw new Error(reply.error);
	if (!reply.result.containers)
		throw new Error(
			`the assist extension in the agent profile (v${reply.version}) cannot use containers yet, so nothing was opened. ${updateExtensionHint}`,
		);
}

/** The configured login called `name`, with its 1Password item's ID. */
export async function chooseLogin(
	target: BrowserTarget,
	name: string,
): Promise<TabLogin> {
	const { browser } = loadConfig();
	const { item } = configuredLogin(name, browser.logins);
	await requireContainers(target);
	const op = createOpRunner({
		platform: detectPlatform(),
		configured: browser.opPath,
	});
	return { name, itemId: await loginItemId(op, item) };
}
