import type { AdvicePayload } from "../../../../../advise/AdvicePayload";
import { payloadBudget } from "./payloadBudget";
import { SessionInstructionsCard } from "./SessionInstructionsCard";
import { shorteningAction } from "./shorteningAction";
import type { ShorteningLauncher } from "./useShorteningLauncher";

type Props = { payload: AdvicePayload | undefined; launch: ShorteningLauncher };

export function RulesInstructionsCard({ payload, launch }: Props) {
	if (!payload) return null;
	return (
		<SessionInstructionsCard
			budget={payloadBudget(payload)}
			shortening={shorteningAction(launch, payload)}
		/>
	);
}
