import type { HarnessKind } from "../../../../../../../shared/harnesses";
import type { ResolvedLaunch } from "../../../PendingLaunch";
import type { RateLimits } from "../../../../../../../shared/RateLimits";
import type {
	HistoricalSession,
	NodesState,
	SessionInfo,
	Transcript,
	UserMessages,
} from "../../../types";
import type { ServerConflict, SuccessNotice } from "../../../useNotices";

type OutputHandler = (data: string) => void;

export type WsDispatch = {
	setSessions: (s: SessionInfo[]) => void;
	setHistory: (h: HistoricalSession[]) => void;
	getActiveId: () => string | null;
	setActiveId: (id: string) => void;
	setSwitchRequest: (id: string) => void;
	handoffTransfer: (sourceId: string, sessionId: string) => void;
	setActiveByRepo: (active: Record<string, string>) => void;
	setDaemonVersion: (version: string) => void;
	setNodes: (nodes: NodesState) => void;
	setTranscript: (t: Transcript | null) => void;
	setLiveTranscript: (t: Transcript) => void;
	setUserMessages: (m: UserMessages) => void;
	setViewingTranscriptSessionId: (id: string | null) => void;
	setCurrentCwd: (cwd: string) => void;
	setError: (message: string) => void;
	setSuccess: (notice: SuccessNotice) => void;
	setServerConflict: (conflict: ServerConflict) => void;
	resolvePendingLaunch: () => ResolvedLaunch;
	failPendingLaunch: (message: string) => void;
	setRateLimits: (limits: RateLimits) => void;
	setHarnessRateLimits?: (harness: HarnessKind, limits: RateLimits) => void;
	markInitialized: (id: string) => void;
	buffers: React.RefObject<Map<string, string>>;
	handlers: React.RefObject<Map<string, OutputHandler>>;
};
