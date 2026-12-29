import { formatAllSites } from "./formatAllSites";
import { formatPendingExtension } from "./formatPendingExtension";
import { formatScreenshots } from "./formatScreenshots";
import { formatSiteStatus } from "./formatSiteStatus";
import { newerPackedVersion } from "./newerPackedVersion";
import { requestTab } from "./requestTab";

export async function browserStatus(options: {
	url?: string;
	server: string;
	browser?: string;
}): Promise<void> {
	const result = await requestTab(options, {
		op: "status",
		url: options.url,
	});
	console.log(`extension: connected (v${result.version})`);
	const pending = result.extensionUpdate
		? `extension update: ${result.extensionUpdate}`
		: formatPendingExtension(
				result.browser,
				await newerPackedVersion(result.version),
			);
	if (pending) console.log(pending);
	console.log(formatSiteStatus(result));
	const allSites = formatAllSites(result.browser, result);
	if (allSites) console.log(allSites);
	console.log(formatScreenshots(result));
}
