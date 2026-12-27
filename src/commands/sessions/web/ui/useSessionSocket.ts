export type { SessionInfo } from "./types";

import { useMemo } from "react";
import { showBrowserPromptAction } from "./showBrowserPromptAction";
import { useCloneBaseRepos } from "./useSessionSocket/useCloneBaseRepos";
import { useActiveSelectionSync } from "./useSessionSocket/useActiveSelectionSync";
import { useReportRenderedStatus } from "./useSessionSocket/useReportRenderedStatus";
import { useReportUserActivity } from "./useSessionSocket/useReportUserActivity";
import { useNodeSelection } from "./useNodeSelection";
import { useSend } from "./useSessionSocket/useSend";
import { useSessionActions } from "./useSessionSocket/useSessionActions";
import { useTranscriptNavigation } from "./useSessionSocket/useTranscriptNavigation";
import { viewedLinkedNodes } from "./useSessionSocket/viewedLinkedNodes";
import { useWsConnection } from "./useSessionSocket/useWsConnection";

export type SessionSocket = ReturnType<typeof useSessionSocket>;

export function useSessionSocket() {
	const conn = useWsConnection();
	const { wsRef, buffers, handlers, addPendingLaunch, activeId, sessions } =
		conn;

	const nodeSelection = useNodeSelection(conn.nodes);
	const send = useSend(wsRef, addPendingLaunch);
	const actions = useSessionActions(send, buffers, handlers);
	const showBrowserPrompt = useMemo(
		() => showBrowserPromptAction(send, conn.setError),
		[send, conn.setError],
	);
	const cloneBaseRepos = useCloneBaseRepos(conn.history, conn.nodes);
	useActiveSelectionSync(activeId, sessions, conn.history, send);
	useReportRenderedStatus(sessions, send);
	const activeNode = sessions.find((s) => s.id === activeId)?.node;
	useReportUserActivity(send, viewedLinkedNodes(activeNode, nodeSelection));

	const nav = useTranscriptNavigation(
		send,
		conn.setActiveId,
		conn.setViewingTranscriptSessionId,
	);

	return {
		...conn,
		...actions,
		...nav,
		nodeSelection,
		cloneBaseRepos,
		showBrowserPrompt,
	};
}
