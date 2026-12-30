import { isReviewPhase } from "../../../../../../../isReviewPhase";
import type { SessionInfo } from "../../../../../../../types";

type PhaseCaption = {
	text: string | undefined;
	count?: string;
	finalPhase?: boolean;
};

export function sessionPhaseCaption(session: SessionInfo): PhaseCaption {
	const { activity, status, subtitle } = session;
	if (activity?.kind !== "backlog" || status === "done" || !activity.phaseName)
		return { text: subtitle };

	const { phase, phaseName, totalPhases } = activity;
	if (!phase || !totalPhases) return { text: phaseName };
	return {
		text: phaseName,
		count: `${phase}/${totalPhases}`,
		finalPhase: isReviewPhase(session),
	};
}
