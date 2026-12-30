import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const moduleDir = dirname(fileURLToPath(import.meta.url));

function setupTextPath(): string {
	const bundled = join(moduleDir, "commands/docs/docsReviewSetup.txt");
	return existsSync(bundled) ? bundled : join(moduleDir, "docsReviewSetup.txt");
}

export function docsReviewSetup(): void {
	console.log(readFileSync(setupTextPath(), "utf8").trimEnd());
}
