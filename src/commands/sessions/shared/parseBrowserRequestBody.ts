import {
	type BrowserRequestDetails,
	browserRequestSchema,
} from "./browserRequestSchema";

export function parseBrowserRequestBody(
	body: string,
): BrowserRequestDetails | undefined {
	try {
		return browserRequestSchema.safeParse(JSON.parse(body)).data;
	} catch {
		return undefined;
	}
}
