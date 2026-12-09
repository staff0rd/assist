import { requestTab } from "./requestTab";

export async function browserType(
	ref: string,
	text: string,
	options: { submit?: boolean; url?: string; server: string; browser?: string },
): Promise<void> {
	await requestTab(options, {
		op: "type",
		url: options.url,
		ref,
		text,
		submit: options.submit,
	});
}
