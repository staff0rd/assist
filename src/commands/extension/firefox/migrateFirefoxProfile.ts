import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseIni } from "./parseIni";
import { pointInstallAtProfile } from "./pointInstallAtProfile";
import { serializeIni } from "./serializeIni";

const read = (path: string) =>
	existsSync(path) ? readFileSync(path, "utf8") : "";

export function migrateFirefoxProfile(
	dataDir: string,
	installHash: string,
	profilePath: string,
	now = new Date(),
): { changed: boolean; backups: string[] } {
	const paths = {
		profiles: join(dataDir, "profiles.ini"),
		installs: join(dataDir, "installs.ini"),
	};
	const current = {
		profiles: read(paths.profiles),
		installs: read(paths.installs),
	};
	const next = pointInstallAtProfile(current, installHash, profilePath);
	const unchanged = (key: "profiles" | "installs") =>
		serializeIni(parseIni(current[key])) === serializeIni(parseIni(next[key]));
	if (unchanged("profiles") && unchanged("installs"))
		return { changed: false, backups: [] };
	const stamp = now.toISOString().replace(/[:.]/g, "-");
	const backups = Object.values(paths)
		.filter((path) => existsSync(path))
		.map((path) => {
			const backup = `${path}.assist-backup-${stamp}`;
			copyFileSync(path, backup);
			return backup;
		});
	writeFileSync(paths.profiles, next.profiles);
	writeFileSync(paths.installs, next.installs);
	return { changed: true, backups };
}
