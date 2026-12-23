/** Positions of the longest run of values that are already in order. */
export function longestIncreasing(values: number[]): Set<number> {
	const lengths = values.map(() => 1);
	const previous = values.map(() => -1);
	let last = -1;
	values.forEach((value, i) => {
		for (let j = 0; j < i; j += 1) {
			if (values[j] >= value || lengths[j] < lengths[i]) continue;
			lengths[i] = lengths[j] + 1;
			previous[i] = j;
		}
		if (last === -1 || lengths[i] > lengths[last]) last = i;
	});
	const kept = new Set<number>();
	for (let i = last; i !== -1; i = previous[i]) kept.add(i);
	return kept;
}
