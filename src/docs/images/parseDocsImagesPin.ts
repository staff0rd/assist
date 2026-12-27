import { z } from "zod";

export const DOCS_IMAGES_PIN_FILE = "docs/images.json";

const docsImagesPinSchema = z.strictObject({
	repository: z.string().min(1),
	commit: z.string().regex(/^[0-9a-f]{40}$/, "must be a full commit SHA"),
});

export type DocsImagesPin = z.infer<typeof docsImagesPinSchema>;

export function parseDocsImagesPin(
	text: string,
	source: string,
): DocsImagesPin {
	const result = docsImagesPinSchema.safeParse(JSON.parse(text));
	if (!result.success)
		throw new Error(`${source}:\n${z.prettifyError(result.error)}`);
	return result.data;
}
