import { readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";

const docsImagesPinSchema = z.strictObject({
	repository: z.string().min(1),
	commit: z.string().regex(/^[0-9a-f]{40}$/, "must be a full commit SHA"),
});

type DocsImagesPin = z.infer<typeof docsImagesPinSchema>;

export function readDocsImagesPin(repoRoot: string): DocsImagesPin {
	const path = join(repoRoot, "docs/images.json");
	const result = docsImagesPinSchema.safeParse(
		JSON.parse(readFileSync(path, "utf8")),
	);
	if (!result.success)
		throw new Error(`${path}:\n${z.prettifyError(result.error)}`);
	return result.data;
}
