import { describeBrowser } from "../../../extension/browserLink/describeBrowser";
import type { LinkHello } from "./linkFromHello";

export function logLinkHello({ version, browser }: LinkHello): void {
	const from = browser ? ` from ${describeBrowser(browser)}` : "";
	console.log(`browser link: extension v${version} connected${from}`);
}
