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
	const closing = activeSession?.closing === true;
	const starting =
		activeSession !== undefined &&
		!closing &&
		isSessionStarting(activeSession, initialized);
	const startingLabel = starting
		? (activeSession.seeding ?? "Starting session…")
		: undefined;
	// why: a dismissed stopped or errored session is closing without ever counting as starting
	const loadingLabel =
		closing && !initialized.has(activeSession.id)
			? "Closing session…"
			: startingLabel;

	return (
		<TerminalPanes
			sessions={sessions}
			activeId={activeId}
			loadingLabel={loadingLabel}
			loadingInstall={starting ? activeSession.seedingInstall : undefined}
			onOutput={onOutput}
			sendInput={sendInput}
			sendResize={sendResize}
		/>
	);
}
