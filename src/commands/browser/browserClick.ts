import { requestTab } from "./requestTab";

export async function browserClick(
	ref: string,
	options: { url?: string; doing: string; server: string; browser?: string },
): Promise<void> {
	await requestTab(options, {
		op: "click",
		url: options.url,
		doing: options.doing,
		ref,
	});
}
