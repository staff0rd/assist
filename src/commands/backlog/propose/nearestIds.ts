function editDistance(a: string, b: string): number {
	let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
	for (let i = 1; i <= a.length; i++) {
		const current = [i];
		for (let j = 1; j <= b.length; j++)
			current[j] = Math.min(
				previous[j] + 1,
				current[j - 1] + 1,
				previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
			);
		previous = current;
	}
	return previous[b.length];
}

export function nearestIds(target: string, ids: string[], count = 3): string[] {
	const needle = target.toLowerCase();
	return ids
		.map((id) => ({ id, distance: editDistance(needle, id.toLowerCase()) }))
		.sort((a, b) => a.distance - b.distance || a.id.localeCompare(b.id))
		.slice(0, count)
		.map(({ id }) => id);
}
