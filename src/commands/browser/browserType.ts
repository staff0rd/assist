import { requestTab } from "./requestTab";

export async function browserType(
	ref: string,
	text: string,
	options: {
		submit?: boolean;
		url?: string;
		doing: string;
		server: string;
		browser?: string;
	},
): Promise<void> {
	await requestTab(options, {
		op: "type",
		url: options.url,
		doing: options.doing,
		ref,
		text,
		submit: options.submit,
	});
}
