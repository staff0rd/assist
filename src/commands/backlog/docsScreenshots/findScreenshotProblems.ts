import { existsSync } from "node:fs";
import { join } from "node:path";
import { listImagesChangedSince } from "../../../docs/images/listImagesChangedSince";
import { DOCS_IMAGES_PIN_FILE } from "../../../docs/images/parseDocsImagesPin";
import { getProjectRoot } from "../../../shared/loadConfig";
import { branchDiffBase } from "../../sessions/web/branchDiffBase";
import { checkStoryScreenshots } from "./checkStoryScreenshots";
import { listChangedScreenshots } from "./listChangedScreenshots";
import { listDeclaredScreenshots } from "./listDeclaredScreenshots";

const PAGES_DIR = join("docs", "src", "content", "docs");
const SCREENSHOTS_DIR = join("docs", "public", "screenshots");

async function listChanged(root: string): Promise<Set<string>> {
	if (!existsSync(join(root, DOCS_IMAGES_PIN_FILE)))
		return listChangedScreenshots(root, SCREENSHOTS_DIR);
	const base = await branchDiffBase(root);
	if (!base)
		throw new Error(
			"Can't tell which docs images changed: no default branch on origin to compare with",
		);
	return listImagesChangedSince(root, base);
}

export async function findScreenshotProblems(
	uiStoryIds: number[],
	mappings: Map<number, string[]>,
): Promise<string[]> {
	const root = getProjectRoot();
	return checkStoryScreenshots({
		uiStoryIds,
		mappings,
		declared: listDeclaredScreenshots(join(root, PAGES_DIR)),
		changed: await listChanged(root),
	});
}
