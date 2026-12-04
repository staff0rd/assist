export type GitResult = { ok: boolean; out: string };

// why: a windows-origin repo (C:\…) must run git natively over interop — the WSL process can't chdir into a Windows path, so it would otherwise derive a different origin than the Windows host and its backlog queries would find no items
export function gitInvocation(cwd: string, args: string[]) {
	const windows = /^[A-Za-z]:[\\/]/.test(cwd);
	return {
		file: windows ? "git.exe" : "git",
		argv: windows ? ["-C", cwd, ...args] : args,
		options: { windowsHide: true, ...(windows ? {} : { cwd }) },
	};
}

export function remoteNames(out: string): string[] {
	return out
		.split("\n")
		.map((r) => r.trim())
		.filter(Boolean);
}
