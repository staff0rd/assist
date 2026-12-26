type Pair<T> = { was?: T | undefined; now?: T | undefined };

/** Pairs reworded blocks in order, keeping the most similar text together and
 * listing removed blocks ahead of the ones added in their place. A score of 0
 * keeps two blocks apart. */
export function pairSimilar<T>(
	was: T[],
	now: T[],
	score: (wasIndex: number, nowIndex: number) => number,
): Pair<T>[] {
	const best = Array.from({ length: was.length + 1 }, () =>
		Array.from({ length: now.length + 1 }, () => 0),
	);
	for (let i = was.length - 1; i >= 0; i--)
		for (let j = now.length - 1; j >= 0; j--)
			best[i][j] = Math.max(
				best[i + 1][j],
				best[i][j + 1],
				best[i + 1][j + 1] + score(i, j),
			);
	const pairs: Pair<T>[] = [];
	let i = 0;
	let j = 0;
	while (i < was.length || j < now.length) {
		if (i < was.length && best[i][j] === best[i + 1][j])
			pairs.push({ was: was[i++] });
		else if (j < now.length && best[i][j] === best[i][j + 1])
			pairs.push({ now: now[j++] });
		else pairs.push({ was: was[i++], now: now[j++] });
	}
	return pairs;
}
