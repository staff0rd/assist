import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { listFirefoxProfiles } from "./listFirefoxProfiles";

export function readProfiles(dataDir: string | undefined) {
	const path = dataDir && join(dataDir, "profiles.ini");
	return path && existsSync(path)
		? listFirefoxProfiles(readFileSync(path, "utf8"))
		: [];
}
