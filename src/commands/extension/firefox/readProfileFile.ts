import { readFileSync } from "node:fs";
import { join } from "node:path";

/** A text file in a Firefox profile, empty when the profile has none. */
export function readProfileFile(profileDir: string, name: string): string {
	try {
		return readFileSync(join(profileDir, name), "utf8");
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code === "ENOENT") return "";
		throw error;
	}
}
