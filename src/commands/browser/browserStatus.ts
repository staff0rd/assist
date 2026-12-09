import { extensionUpdateStatus } from "../extension/extensionUpdateStatus";
import { fetchLatestSignedExtension } from "../extension/fetchLatestSignedExtension";
import { formatExtensionUpdate } from "./formatExtensionUpdate";
import { formatSiteStatus } from "./formatSiteStatus";
import { requestTab } from "./requestTab";

export async function browserStatus(options: {
	url?: string;
	server: string;
	browser?: string;
}): Promise<void> {
	const signed = fetchLatestSignedExtension().catch(() => undefined);
	const result = await requestTab(options, {
		op: "status",
		url: options.url,
	});
	console.log(`extension: connected (v${result.version})`);
	console.log(
		formatExtensionUpdate(extensionUpdateStatus(result.version, await signed)),
	);
	console.log(formatSiteStatus(result));
}
