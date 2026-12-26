import type { LoginContainer } from "../../extension/browserLink/types";
import { type BrowserTarget, requestBrowser } from "../requestBrowser";
import { updateExtensionHint } from "./updateExtensionHint";

/** The containers of every login used in the agent profile, whichever repo configures it. */
export async function readContainers({
	server,
}: BrowserTarget): Promise<LoginContainer[]> {
	const reply = await requestBrowser(
		{ server },
		{ op: "tabs", action: "list" },
	);
	if (!reply.ok) throw new Error(reply.error);
	const { containers } = reply.result;
	if (!Array.isArray(containers))
		throw new Error(
			`the assist extension in the agent profile (v${reply.version}) cannot list containers yet. ${updateExtensionHint}`,
		);
	return containers;
}
