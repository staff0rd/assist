import { existsSync } from "node:fs";
import { delimiter, join } from "node:path";
import { expandTilde } from "../../../shared/expandTilde";

type Lookup = {
	configured?: string;
	platform: string;
	pathEnv?: string;
	exists?: (path: string) => boolean;
};

type OpPath = { path: string } | { tried: string[] };

/** The 1Password CLI to run: `browser.opPath`, else `op` on PATH, else (under WSL) the Windows `op.exe` on PATH. */
export function resolveOpPath({
	configured,
	platform,
	pathEnv = process.env.PATH ?? "",
	exists = existsSync,
}: Lookup): OpPath {
	if (configured) {
		const path = expandTilde(configured);
		return exists(path) ? { path } : { tried: [`browser.opPath ${path}`] };
	}
	const names = platform === "wsl" ? ["op", "op.exe"] : ["op"];
	const dirs = pathEnv.split(delimiter).filter(Boolean);
	for (const name of names)
		for (const dir of dirs) {
			const path = join(dir, name);
			if (exists(path)) return { path };
		}
	return { tried: names.map((name) => `${name} on PATH`) };
}
