import { type RefObject, useMemo } from "react";
import {
	createRunAction,
	inputAction,
	interruptSessionAction,
	setAutoAdvanceAction,
	setYoloAction,
	setAutoApproveAction,
	setStarredAction,
	stopSessionAction,
} from "../resumeSessionAction";
import { prDecisionAction } from "./useSessionActions/prDecisionAction";
import { useLaunchActions } from "./useSessionActions/useLaunchActions";
import { useTransferActions } from "./useSessionActions/useTransferActions";
import { useLifecycleActions } from "./useSessionActions/useLifecycleActions";
import { outputAction } from "./useSessionActions/outputAction";
import { dequeueMessageAction } from "../dequeueMessageAction";
import { rewindMessageAction } from "../rewindMessageAction";
import { runShellCommandAction } from "../runShellCommandAction";
import { stopShellCommandAction } from "../stopShellCommandAction";
import { discardShellResultAction } from "../discardShellResultAction";
import { resizeAction } from "../resizeAction";

type SendFn = (msg: object) => boolean;
type OutputHandler = (data: string) => void;

export function useSessionActions(
	send: SendFn,
	buffers: RefObject<Map<string, string>>,
	handlers: RefObject<Map<string, OutputHandler>>,
) {
	const actions = {
		...useLaunchActions(send),
		sendInput: useMemo(() => inputAction(send), [send]),
		sendResize: useMemo(() => resizeAction(send), [send]),
		sendPrDecision: useMemo(() => prDecisionAction(send), [send]),
		setAutoApprove: useMemo(() => setAutoApproveAction(send), [send]),
		setAutoAdvance: useMemo(() => setAutoAdvanceAction(send), [send]),
		setYolo: useMemo(() => setYoloAction(send), [send]),
		setStarred: useMemo(() => setStarredAction(send), [send]),
		stopSession: useMemo(() => stopSessionAction(send), [send]),
		interruptSession: useMemo(() => interruptSessionAction(send), [send]),
		dequeueMessage: useMemo(() => dequeueMessageAction(send), [send]),
		rewindMessage: useMemo(() => rewindMessageAction(send), [send]),
		runShellCommand: useMemo(() => runShellCommandAction(send), [send]),
		stopShellCommand: useMemo(() => stopShellCommandAction(send), [send]),
		discardShellResult: useMemo(() => discardShellResultAction(send), [send]),
		startRun: useMemo(() => createRunAction(send), [send]),
		...useTransferActions(send),
	};

	const onOutput = useMemo(
		() => outputAction(send, buffers.current, handlers.current),
		[send, buffers, handlers],
	);

	return {
		...actions,
		...useLifecycleActions(send, buffers),
		onOutput,
	};
}
