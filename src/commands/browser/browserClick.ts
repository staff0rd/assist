import { requestTab } from "./requestTab";

export async function browserClick(
	ref: string,
	options: { url?: string; server: string; browser?: string },
): Promise<void> {
	await requestTab(options, { op: "click", url: options.url, ref });
}
