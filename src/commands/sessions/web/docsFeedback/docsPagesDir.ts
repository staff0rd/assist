import type { DocsFeedback } from "./docsFeedbackSchema";

const ASSIST_PAGES_DIR = "docs/src/content/docs/";
const ASSIST_SITE_DIR = "docs/src/";

function sameWhenSlugged(a: string, b: string): boolean {
	const [keyA, keyB] = [a, b].map((segment) =>
		segment.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ""),
	);
	return keyA === keyB;
}

function foldersInId(pageId: string, fileName: string): string[] {
	const segments = pageId.split("/");
	const isFolderIndex =
		/^index\.mdx?$/i.test(fileName) && segments.at(-1) !== "index";
	return isFolderIndex ? segments : segments.slice(0, -1);
}

export function docsPagesDir({
	pageId,
	source,
}: Pick<DocsFeedback, "pageId" | "source">): string {
	if (source.startsWith(ASSIST_PAGES_DIR)) return ASSIST_SITE_DIR;
	const pageFolders = source.split("/");
	const fileName = pageFolders.pop() ?? "";
	const inId = foldersInId(pageId, fileName);
	const rootDepth = pageFolders.length - inId.length;
	const idFollowsFolders =
		rootDepth >= 0 &&
		inId.every((id, i) => sameWhenSlugged(id, pageFolders[rootDepth + i]));
	return (idFollowsFolders ? pageFolders.slice(0, rootDepth) : pageFolders)
		.map((folder) => `${folder}/`)
		.join("");
}
