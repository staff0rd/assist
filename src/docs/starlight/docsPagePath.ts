import { sep } from "node:path";
import { fileURLToPath } from "node:url";
import type { DocsSite } from "./DocsSite";

/** The path of a file being rendered, or nothing when it is not a docs page. */
export function docsPagePath(
	{ pagesDir }: DocsSite,
	fileURL: URL | undefined,
): string | undefined {
	const path = fileURL && fileURLToPath(fileURL);
	return path?.startsWith(pagesDir + sep) ? path : undefined;
}
