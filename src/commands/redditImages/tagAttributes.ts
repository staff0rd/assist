import { decodeHTMLAttribute } from "entities";

export function tagAttributes(tag: string): Record<string, string> {
	return Object.fromEntries(
		[...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, name, value]) => [
			name,
			decodeHTMLAttribute(value),
		]),
	);
}
