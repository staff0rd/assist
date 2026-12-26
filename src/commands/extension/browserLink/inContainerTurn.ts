let last: Promise<unknown> = Promise.resolve();

/** Runs changes to login containers one at a time, as two first commands at once would each create a container. */
export function inContainerTurn<T>(work: () => Promise<T>): Promise<T> {
	const working = last.then(work);
	last = working.catch(() => undefined);
	return working;
}
