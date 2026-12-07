import { readFile } from "node:fs/promises";
import type { PackState } from "./nextBuildNumber";

export async function readPackState(
	path: string,
): Promise<PackState | undefined> {
	try {
		const state = JSON.parse(await readFile(path, "utf8")) as PackState;
		return typeof state.build === "number" ? state : undefined;
	} catch {
		return undefined;
	}
}
