import { formatAllSites } from "./formatAllSites";
import { formatSiteStatus } from "./formatSiteStatus";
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
	console.log(formatSiteStatus(result));
	const allSites = formatAllSites(result.browser, result);
	if (allSites) console.log(allSites);
}
