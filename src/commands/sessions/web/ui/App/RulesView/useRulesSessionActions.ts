import type { SessionSocket } from "../../useSessionSocket";
import { useRuleComments } from "./useRuleComments";
import { useShorteningLauncher } from "./useShorteningLauncher";

export type RulesSocket = Pick<
	SessionSocket,
	"sessions" | "sendInput" | "createHarnessSession"
>;

export function useRulesSessionActions(
	cwd: string,
	socket: RulesSocket,
	cardId: string | null,
) {
	return {
		comments: useRuleComments(cwd, socket.sessions, cardId, socket.sendInput),
		launch: useShorteningLauncher(cwd, socket.createHarnessSession),
	};
}
