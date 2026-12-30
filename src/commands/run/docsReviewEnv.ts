import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { RunConfig } from "../../shared/types";

const moduleDir = dirname(fileURLToPath(import.meta.url));

function pluginPath(): string {
	const bundled = join(moduleDir, "docsReview", "plugin.js");
	if (existsSync(bundled)) return bundled;
	return join(moduleDir, "../../../dist/docsReview/plugin.js");
}

/** The entry's environment, with the docs review plugin named when it serves
 * docs. */
export function docsReviewEnv({
	server,
	env,
}: Pick<RunConfig, "server" | "env">): Record<string, string> | undefined {
	if (server !== "docs") return env;
	// why: a URL, as Windows cannot import a path that starts with a drive letter
	return { ASSIST_DOCS_REVIEW: pathToFileURL(pluginPath()).href, ...env };
}
