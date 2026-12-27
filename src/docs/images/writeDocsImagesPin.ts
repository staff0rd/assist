import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { DOCS_IMAGES_PIN_FILE, type DocsImagesPin } from "./parseDocsImagesPin";

export function writeDocsImagesPin(repoRoot: string, pin: DocsImagesPin): void {
	writeFileSync(
		join(repoRoot, DOCS_IMAGES_PIN_FILE),
		`${JSON.stringify(pin, null, "\t")}\n`,
	);
}
