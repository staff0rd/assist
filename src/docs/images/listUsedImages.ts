import { join } from "node:path";
import { listDeclaredScreenshots } from "../../commands/backlog/docsScreenshots/listDeclaredScreenshots";

export function listUsedImages(repoRoot: string): Set<string> {
	const screenshots = listDeclaredScreenshots(
		join(repoRoot, "docs/src/content/docs"),
	);
	return new Set([
		"og.png",
		...[...screenshots].map((file) => `screenshots/${file}`),
	]);
}
