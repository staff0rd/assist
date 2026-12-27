import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
	DOCS_IMAGES_PIN_FILE,
	type DocsImagesPin,
	parseDocsImagesPin,
} from "./parseDocsImagesPin";

export function readDocsImagesPin(repoRoot: string): DocsImagesPin {
	const path = join(repoRoot, DOCS_IMAGES_PIN_FILE);
	return parseDocsImagesPin(readFileSync(path, "utf8"), path);
}
