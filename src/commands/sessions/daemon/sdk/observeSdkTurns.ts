import type { SdkTurnTracker } from "./createSdkTurnTracker";
import type { DrivenTurnStatus } from "./DrivenTurnEvent";
import type { ResumedIdle } from "./idleCompaction/readLastTurnEnd";

type SdkTurnObserver = {
	busy: () => void;
	idle: () => void;
	context: (tokens: number) => void;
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
		send: (text: string) => {
			observer?.busy();
			turn.send(text);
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
		setContextTokens: (tokens: number) => observer?.context(tokens),
		resumed: (state: ResumedIdle) => observer?.resumed(state),
	};
}
