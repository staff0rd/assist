import type { ReactNode } from "react";
import { SplitPanel } from "../../SplitPanel";
import { useDiffPanelSource } from "./SessionDiffSplit/useDiffPanelSource";
import type { SessionInfo } from "../../../types";

export function SessionDiffSplit({
	sessionId,
	sessions,
	sendInput,
	children,
}: {
	sessionId: string | null;
	sessions: SessionInfo[];
	sendInput: (sessionId: string, data: string) => void;
	children: ReactNode;
}) {
	const diff = useDiffPanelSource(sessionId, sessions, sendInput);
	return <SplitPanel sources={[diff]}>{children}</SplitPanel>;
}
