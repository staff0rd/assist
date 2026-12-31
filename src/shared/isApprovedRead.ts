import { resolve } from "node:path";
import { appliesFixStructure } from "./appliesFixStructure";
import { changesBrowserTabs } from "./changesBrowserTabs";
import { confirmsDocsApproval } from "./confirmsDocsApproval";
import { configuresReleases } from "./configuresReleases";
import { isGhApiRead } from "./isGhApiRead";
import { findCliRead, findCliWrite } from "./loadCliReads";
import { matchesAllow } from "./matchesAllow";
import { mutatesNodeLinks } from "./mutatesNodeLinks";
import { removesBrowserLogin } from "./removesBrowserLogin";
import { revealsConfigSecret } from "./revealsConfigSecret";
import { normalizeMsysPath } from "./normalizeMsysPath";
import { isCdToReadAllowedDir } from "./isCdToReadAllowedDir";

/**
 * Check whether a single (non-compound) command is an approved read-only
 * operation. Returns a human-readable reason string when approved, or
 * `undefined` when the command is not recognised.
 */
const SAFE_BUILTINS = new Set(["true", "false"]);

export function isApprovedRead(
	command: string,
	toolName = "Bash",
): string | undefined {
	if (revealsConfigSecret(command)) return undefined;

	if (SAFE_BUILTINS.has(command)) return `safe shell builtin: ${command}`;

	if (isCdToCwd(command)) return "cd to current directory";

	const cdRead = isCdToReadAllowedDir(command);
	if (cdRead) return cdRead;

	// why: the cli-reads entry matches by prefix, so the read entry would otherwise cover the mutating --apply run too
	if (appliesFixStructure(command)) return undefined;

	if (configuresReleases(command)) return undefined;

	if (mutatesNodeLinks(command)) return undefined;

	if (changesBrowserTabs(command)) return undefined;

	if (removesBrowserLogin(command)) return undefined;

	if (confirmsDocsApproval(command)) return undefined;

	const matchedRead = findCliRead(command);
	if (matchedRead) return `Read-only CLI command: ${matchedRead}`;

	const matchedWrite = findCliWrite(command);
	if (matchedWrite) return `Allowed CLI write: ${matchedWrite}`;

	if (isGhApiRead(command)) return "Read-only gh api command";

	const allowMatch = matchesAllow(toolName, command);
	if (allowMatch) return `Allowed by settings: ${allowMatch}`;

	return undefined;
}

/**
 * Returns true when the command is `cd` to the current working directory.
 * Handles bare `cd`, `cd .`, and absolute paths that resolve to cwd.
 */
function isCdToCwd(command: string): boolean {
	const parts = command.split(/\s+/);
	if (parts[0] !== "cd" || parts.length > 2) return false;

	// bare `cd` (goes to $HOME) — not cwd
	if (parts.length === 1) return false;

	const resolved = resolve(normalizeMsysPath(parts[1]));
	return resolved === resolve(process.cwd());
}
