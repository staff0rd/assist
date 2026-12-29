import type { LinkPresenceOptions } from "./createLinkPresence";
import { attachLinkSocket } from "./attachLinkSocket";
import { askToAnswerPrompt } from "./askToAnswerPrompt";
import { askToShowPrompt } from "./askToShowPrompt";
import { askToSubmitSignin } from "./askToSubmitSignin";
import { createAgentAccess } from "./createAgentAccess";
import { createAgentClaims } from "./createAgentClaims";
import { createGrantListeners } from "./createGrantListeners";
import { createLinkState } from "./createLinkState";
import { createRestartHold } from "./createRestartHold";
import {
	createWindowRaises,
	type RaiseMarkedWindow,
} from "./createWindowRaises";
import { requestFromLinks } from "./requestFromLinks";
import type { LinkSocket } from "./LinkSocket";
import { reachableBrowsers } from "./reachableBrowsers";
import { createPendingReplies } from "./createPendingReplies";
import type { WindowTiler } from "./tileOpenedWindow";

export function createBrowserLink({
	raiseMarked,
	tiler,
	...options
}: LinkPresenceOptions & {
	raiseMarked?: RaiseMarkedWindow;
	tiler?: WindowTiler;
} = {}) {
	const state = createLinkState<LinkSocket>(options);
	const replies = createPendingReplies<LinkSocket>();
	const parts = {
		state,
		replies,
		claims: createAgentClaims(options.now),
		grants: createGrantListeners(),
		raises: createWindowRaises(raiseMarked, tiler),
		hold: createRestartHold(),
		sessions: new Set<string>(),
	};

	return {
		attach: attachLinkSocket(parts),

		connectedVersion: (): string | undefined => state.ranked()[0]?.version,

		browsers: () => reachableBrowsers(parts),

		agent: createAgentAccess(parts),

		issueAgentClaim: parts.claims.issue,

		showPrompt: askToShowPrompt(parts),

		answerPrompt: askToAnswerPrompt(parts),

		submitSignin: askToSubmitSignin(parts),

		request: requestFromLinks(parts),
	};
}
