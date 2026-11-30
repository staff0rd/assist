export function moveStory<T>(items: T[], index: number, offset: -1 | 1): T[] {
	const target = index + offset;
	if (target < 0 || target >= items.length) return items;
	const next = [...items];
	[next[index], next[target]] = [next[target], next[index]];
	return next;
}
