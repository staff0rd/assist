import { createContext, useContext } from "react";

export type RewindReply = { ok: boolean; reason?: string };

export type RewindMessage = (
	sessionId: string,
	rewindTo: string,
) => Promise<RewindReply>;

export const RewindMessageContext = createContext<RewindMessage | undefined>(
	undefined,
);

export function useRewindMessage(): RewindMessage | undefined {
	return useContext(RewindMessageContext);
}
