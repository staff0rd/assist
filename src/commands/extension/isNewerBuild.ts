function parts(version: string): number[] | undefined {
	if (!/^\d+(\.\d+)*$/.test(version)) return undefined;
	return version.split(".").map(Number);
}

export function isNewerBuild(candidate: string, current: string): boolean {
	const next = parts(candidate);
	const installed = parts(current);
	if (!next || !installed) return false;
	for (let i = 0; i < Math.max(next.length, installed.length); i++) {
		const diff = (next[i] ?? 0) - (installed[i] ?? 0);
		if (diff !== 0) return diff > 0;
	}
	return false;
}
