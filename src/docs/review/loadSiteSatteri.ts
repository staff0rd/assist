import { existsSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import type { SiteSatteri } from "./siteMarkdownReader";

function packageDir(from: string, name: string): string | undefined {
	for (let dir = from; ; dir = dirname(dir)) {
		const candidate = join(dir, "node_modules", name);
		if (existsSync(join(candidate, "package.json")))
			return realpathSync(candidate);
		if (dir === dirname(dir)) return undefined;
	}
}

/** Loads the satteri that renders the site, which a strict package manager may
 * only let its processor or Starlight reach. */
export function loadSiteSatteri(astroRoot: string): SiteSatteri {
	const processor = "@astrojs/markdown-satteri";
	const starlight = packageDir(astroRoot, "@astrojs/starlight");
	const from =
		packageDir(astroRoot, processor) ??
		(starlight && packageDir(starlight, processor)) ??
		astroRoot;
	return createRequire(join(from, "package.json"))("satteri");
}
