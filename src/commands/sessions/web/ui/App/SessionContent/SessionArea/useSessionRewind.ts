import { useCallback } from "react";
import type { SessionInfo } from "../../../types";
import type { OnRewind } from "./TranscriptArea/TranscriptPane/rewind/useRewindConfirm";
import { useRewindMessage } from "./TranscriptArea/useRewindMessage";

export function useSessionRewind(
	session: SessionInfo,
	refetch: (sessionId: string) => void,
): OnRewind | undefined {
	const rewindMessage = useRewindMessage();
	const { id } = session;
	const rewind = useCallback<OnRewind>(
		async (rewindTo) => {
			if (!rewindMessage) return { ok: false };
			const reply = await rewindMessage(id, rewindTo);
			if (reply.ok) refetch(id);
			return reply;
		},
		[rewindMessage, refetch, id],
	);
	return rewindMessage && session.harness === "claude-sdk" ? rewind : undefined;
}
