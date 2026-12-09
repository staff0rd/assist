import { existsSync } from "node:fs";
import { join } from "node:path";
import { readPackState } from "./readPackState";

export type LocalBuild = { version: string; xpiPath: string };

export async function readLocalBuild(
	dir: string | undefined,
): Promise<LocalBuild | undefined> {
	if (!dir) return undefined;
	const xpiPath = join(dir, "assist-extension.xpi");
	const state = await readPackState(`${xpiPath}.build.json`);
	if (!state || !existsSync(xpiPath)) return undefined;
	return { version: `${state.version}.${state.build}`, xpiPath };
}
