import { resolve, sep } from "node:path";
import { readSettingsPerms } from "./readSettingsPerms";
import { normalizeMsysPath } from "./normalizeMsysPath";

const READ_RE = /^Read\((.+)\)$/;

export /**
 * Check whether a `cd <path>` command targets a directory covered by a
 * `Read(...)` entry in the settings allow list. Returns a reason string
 * when approved, or `undefined` when not matched.
 */
function isCdToReadAllowedDir(command: string): string | undefined {
	const parts = command.split(/\s+/);
	if (parts[0] !== "cd" || parts.length !== 2) return undefined;

	const target = resolve(normalizeMsysPath(parts[1]));

	for (const entry of readSettingsPerms("allow")) {
		const m = entry.match(READ_RE);
		if (!m) continue;
		const base = globBaseDir(m[1]);
		if (!base) continue;
		const resolved = resolve(normalizeMsysPath(base));
		if (target === resolved || target.startsWith(resolved + sep)) {
			return `cd to Read-allowed directory: ${entry}`;
		}
	}

	return undefined;
}

/**
 * Strip trailing glob segments from a path pattern, returning the fixed
 * directory prefix. Returns an empty string when the whole pattern is a glob.
 */
function globBaseDir(pattern: string): string {
	const base = pattern.replace(/[/\\][^/\\]*[*?[].*$/, "");
	return /[*?[]/.test(base) ? "" : base;
}
