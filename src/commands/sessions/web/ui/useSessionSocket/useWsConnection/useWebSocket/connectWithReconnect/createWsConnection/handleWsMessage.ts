import { handleClear } from "./handleWsMessage/handleClear";
import { handleCreated } from "./handleWsMessage/handleCreated";
import { handleError } from "./handleWsMessage/handleError";
import { handleLimits } from "./handleWsMessage/handleLimits";
import { handleNodes } from "./handleWsMessage/handleNodes";
import { handleNotice } from "./handleWsMessage/handleNotice";
import { handleOutput } from "./handleWsMessage/handleOutput";
import { handleRunConflict } from "./handleWsMessage/handleRunConflict";
import { handleSessions } from "./handleWsMessage/handleSessions";
import { handleSnapshot } from "./handleWsMessage/handleSnapshot";
import { dashboardUse } from "../../../../dashboardUse";
import { dequeueReplies } from "../../../../dequeueReplies";
import { contextBreakdownReplies } from "../../../../contextBreakdownReplies";
import { browserPromptReplies } from "../../../../browserPromptReplies";
import { rewindReplies } from "../../../../rewindReplies";
import { pinCardStore } from "../../../../../PhoneShell/PhonePinCard/pinCardStore";
import { inboxStore } from "../../../../../App/AppShell/AppRoutes/InboxView/inboxStore";
import type {
	HistoricalSession,
	TranscriptMessage,
} from "../../../../../types";
import type { ContextBreakdownReply } from "../../../../../../../../../shared/ContextBreakdown";
import type { ShowPromptResult } from "../../../../../../../shared/ShowPromptResult";
import type { WsDispatch } from "../../WsDispatch";

type Msg = Record<string, unknown>;

function transcriptFrom(msg: Msg) {
	return {
		sessionId: msg.sessionId as string,
		messages: msg.messages as TranscriptMessage[],
	};
}

const wsHandlers: Record<string, (msg: Msg, d: WsDispatch) => void> = {
	sessions: handleSessions,
	created: handleCreated,
	history: (msg, d) => d.setHistory(msg.sessions as HistoricalSession[]),
	transcript: (msg, d) => d.setTranscript(transcriptFrom(msg)),
	"session-transcript": (msg, d) => d.setLiveTranscript(transcriptFrom(msg)),
	"user-messages": (msg, d) =>
		d.setUserMessages({
			sessionId: msg.sessionId as string,
			messages: msg.messages as string[],
		}),
	hello: (msg, d) => d.setDaemonVersion(msg.version as string),
	nodes: handleNodes,
	error: handleError,
	notice: handleNotice,
	inbox: () => {
		void inboxStore.refresh();
		void inboxStore.refreshStatus();
	},
	"inbox-activity": () => void inboxStore.refreshStatus(),
	"unlock-pin": (msg) => pinCardStore.show(msg),
	"unlock-pin-result": (msg) =>
		pinCardStore.resolve(msg.cardId, msg.approved ? "approved" : "failed"),
	"unlock-pin-cleared": (msg) => pinCardStore.closeCard(msg.cardId),
	"run-conflict": handleRunConflict,
	"show-session": (msg, d) => d.setSwitchRequest(msg.sessionId as string),
	"dashboard-superseded": () => dashboardUse.supersede(),
	limits: handleLimits,
	clear: handleClear,
	output: handleOutput,
	snapshot: handleSnapshot,
	dequeued: (msg) => dequeueReplies.settle(msg.requestId, msg.removed === true),
	"context-breakdown": (msg) =>
		contextBreakdownReplies.settle(
			msg.requestId,
			msg as unknown as ContextBreakdownReply,
		),
	"browser-prompt-shown": (msg) =>
		browserPromptReplies.settle(
			msg.requestId,
			msg as unknown as ShowPromptResult,
		),
	rewound: (msg) =>
		rewindReplies.settle(msg.requestId, {
			ok: msg.ok === true,
			...(typeof msg.reason === "string" && { reason: msg.reason }),
		}),
};

export function handleWsMessage(msg: Msg, d: WsDispatch): void {
	wsHandlers[msg.type as string]?.(msg, d);
}
