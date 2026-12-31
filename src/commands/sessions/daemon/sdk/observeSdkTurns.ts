import type { SdkTurnTracker } from "./createSdkTurnTracker";
import type { DrivenTurnStatus, TurnCacheUsage } from "./DrivenTurnEvent";
import type { ResumedIdle } from "./idleCompaction/readLastTurnEnd";

type SdkTurnObserver = {
	busy: () => void;
	idle: () => void;
	context: (tokens: number, usage?: TurnCacheUsage) => void;
	resumed: (state: ResumedIdle) => void;
	dispose: () => void;
};

export type ObservedSdkTurnTracker = ReturnType<typeof observeSdkTurns>;

export function observeSdkTurns(
	turn: SdkTurnTracker,
	observer?: SdkTurnObserver,
) {
	return {
		...turn,
		start: (prompt: string) => {
			observer?.busy();
			turn.start(prompt);
		},
		send: (text: string, closing?: () => string) => {
			observer?.busy();
			turn.send(text, closing);
		},
		setStatus: (next: DrivenTurnStatus) => {
			turn.setStatus(next);
			if (turn.isBusy()) observer?.busy();
			else observer?.idle();
		},
		stopProcessWatch: () => {
			turn.stopProcessWatch();
			observer?.dispose();
		},
		setContextTokens: (tokens: number, usage?: TurnCacheUsage) =>
			observer?.context(tokens, usage),
		resumed: (state: ResumedIdle) => observer?.resumed(state),
	};
}
