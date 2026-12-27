import { useEffect, useRef } from "react";
import { sameOrigin } from "../../../../../../rules/shared/sameOrigin";
import { cardForRepo } from "./useAdoptRepoCard/cardForRepo";
import { findActiveSession } from "../../../findActiveSession";
import { repoGroupCwd } from "../../../repoGroupKey";
import type { HistoricalSession, SessionInfo } from "../../../types";
import { useRouteDeselectsSession } from "../../../useRouteDeselectsSession";

export function useAdoptRepoCard({
	selectedCwd,
	selectedOrigin,
	selectedCardId,
	sessions,
	history,
	activeByRepo,
	onSelect,
}: {
	selectedCwd: string;
	selectedOrigin?: string;
	selectedCardId: string | null;
	sessions: SessionInfo[];
	history: HistoricalSession[];
	activeByRepo: Record<string, string>;
	onSelect: (id: string) => void;
}): void {
	const selected = findActiveSession(selectedCardId, sessions, history);
	const selectedRepo = selected && repoGroupCwd(selected);
	const cardOrigin = selected?.repoGroup?.origin;
	const selectedOriginMatches = Boolean(
		selectedOrigin && cardOrigin && sameOrigin(cardOrigin, selectedOrigin),
	);
	const inSelectedRepo =
		Boolean(selectedRepo && selectedRepo === selectedCwd) ||
		selectedOriginMatches;
	const candidate = cardForRepo(activeByRepo, selectedCwd, sessions);
	const lastCardId = useRef(selectedCardId);
	const deselects = useRouteDeselectsSession();
	useEffect(() => {
		const newCardWillMoveRepo =
			lastCardId.current !== selectedCardId && Boolean(selectedRepo);
		lastCardId.current = selectedCardId;
		if (deselects || newCardWillMoveRepo || inSelectedRepo || !candidate)
			return;
		onSelect(candidate);
	}, [
		selectedCardId,
		selectedRepo,
		inSelectedRepo,
		candidate,
		onSelect,
		deselects,
	]);
}
