import { isSessionStarting } from "../../isSessionStarting";
import type { ResizeFn } from "../../../ResizeFn";
import { TerminalPanes } from "./TerminalArea/TerminalPanes";
import type { SessionInfo } from "../../../types";

type OutputSubscriber = (
	sessionId: string,
	handler: (data: string) => void,
) => () => void;

export type TerminalAreaProps = {
	sessions: SessionInfo[];
	activeId: string | null;
	initialized: Set<string>;
	onOutput: OutputSubscriber;
	sendInput: (sessionId: string, data: string) => void;
	sendResize: ResizeFn;
};

export function TerminalArea({
	sessions,
	activeId,
	initialized,
	onOutput,
	sendInput,
	sendResize,
}: TerminalAreaProps) {
	// why: a new session's terminal is empty until its process emits output, so the previously active pane would otherwise show through
	const activeSession = sessions.find((s) => s.id === activeId);
	const starting =
		activeSession && isSessionStarting(activeSession, initialized);
	const closing = activeSession?.closing === true;
	const overlayLabel = closing
		? "Closing session…"
		: (activeSession?.seeding ?? "Starting session…");

	return (
		<TerminalPanes
			sessions={sessions}
			activeId={activeId}
			loadingLabel={starting ? overlayLabel : undefined}
			loadingInstall={
				starting && !closing ? activeSession.seedingInstall : undefined
			}
			onOutput={onOutput}
			sendInput={sendInput}
			sendResize={sendResize}
		/>
	);
}
