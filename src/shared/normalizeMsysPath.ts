export /**
 * Convert MSYS/Git-Bash style paths (`/c/foo`) to Windows paths (`C:/foo`).
 * Passes non-MSYS paths through unchanged.
 */
function normalizeMsysPath(p: string): string {
	const m = p.match(/^\/([a-zA-Z])(\/.*)/);
	return m ? `${m[1].toUpperCase()}:${m[2]}` : p;
}
