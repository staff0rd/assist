export function spliceBlock<T>(
	list: T[],
	from: number,
	end: number,
	at: number,
): T[] {
	const block = list.slice(from, end);
	const rest = [...list.slice(0, from), ...list.slice(end)];
	return [...rest.slice(0, at), ...block, ...rest.slice(at)];
}
