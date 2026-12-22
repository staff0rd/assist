import { type RefObject, useMemo } from "react";
import {
	createRunAction,
	inputAction,
	interruptSessionAction,
	stopSessionAction,
} from "../resumeSessionAction";
import { prDecisionAction } from "./useSessionActions/prDecisionAction";
import { useSettingActions } from "./useSessionActions/useSettingActions";
import { useLaunchActions } from "./useSessionActions/useLaunchActions";
import { useTransferActions } from "./useSessionActions/useTransferActions";
import { useLifecycleActions } from "./useSessionActions/useLifecycleActions";
import { outputAction } from "./useSessionActions/outputAction";
import { dequeueMessageAction } from "../dequeueMessageAction";
import { readContextAction } from "../readContextAction";
import { rewindMessageAction } from "../rewindMessageAction";
import { runShellCommandAction } from "../runShellCommandAction";
import { stopShellCommandAction } from "../stopShellCommandAction";
import { discardShellResultAction } from "../discardShellResultAction";
import { resizeAction } from "../resizeAction";
import { pinCardActions } from "../pinCardActions";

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
		...useSettingActions(send),
		stopSession: useMemo(() => stopSessionAction(send), [send]),
		interruptSession: useMemo(() => interruptSessionAction(send), [send]),
		dequeueMessage: useMemo(() => dequeueMessageAction(send), [send]),
		readContext: useMemo(() => readContextAction(send), [send]),
		rewindMessage: useMemo(() => rewindMessageAction(send), [send]),
		runShellCommand: useMemo(() => runShellCommandAction(send), [send]),
		stopShellCommand: useMemo(() => stopShellCommandAction(send), [send]),
		discardShellResult: useMemo(() => discardShellResultAction(send), [send]),
		startRun: useMemo(() => createRunAction(send), [send]),
		...useTransferActions(send),
		...useMemo(() => pinCardActions(send), [send]),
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
