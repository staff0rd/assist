import { createContext, useContext } from "react";
import type { ContextBreakdownReply } from "../../../../shared/ContextBreakdown";

export type ReadContext = (sessionId: string) => Promise<ContextBreakdownReply>;

export const ReadContextContext = createContext<ReadContext>(async () => ({
	ok: false,
	reason: "read-failed",
}));

export function useReadContext(): ReadContext {
	return useContext(ReadContextContext);
}
