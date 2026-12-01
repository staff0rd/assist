import { requestTab } from "./requestTab";

export async function browserClick(
	ref: string,
	options: { url?: string; server: string },
): Promise<void> {
	await requestTab(options.server, { op: "click", url: options.url, ref });
}
