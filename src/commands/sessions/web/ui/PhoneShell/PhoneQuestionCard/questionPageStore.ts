import { useCallback, useEffect, useSyncExternalStore } from "react";

const pages = new Map<string, number>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
	listeners.add(listener);
	return () => listeners.delete(listener);
}

/** The question page each request shows, shared with its collapsed footer. */
export const questionPageStore = {
	get: (requestId: string): number => pages.get(requestId) ?? 0,
	set(requestId: string, page: number): void {
		pages.set(requestId, page);
		emit();
	},
	forget(requestId: string): void {
		if (pages.delete(requestId)) emit();
	},
};

function emit(): void {
	for (const listener of listeners) listener();
}

export function useQuestionPage(requestId: string) {
	const page = useSyncExternalStore(subscribe, () =>
		questionPageStore.get(requestId),
	);
	const setPage = useCallback(
		(next: number) => questionPageStore.set(requestId, next),
		[requestId],
	);
	return [page, setPage] as const;
}

/** The card owns its page: it is dropped once the card unmounts. */
export function useOwnedQuestionPage(requestId: string) {
	useEffect(() => () => questionPageStore.forget(requestId), [requestId]);
	return useQuestionPage(requestId);
}
