import { useMemo } from "react";
import { keepNewSessionSettingsAction } from "./keepNewSessionSettingsAction";
import { prDecisionAction } from "./prDecisionAction";

export function usePreviewActions(send: (msg: object) => boolean) {
	return {
		sendPrDecision: useMemo(() => prDecisionAction(send), [send]),
		keepNewSessionSettings: useMemo(
			() => keepNewSessionSettingsAction(send),
			[send],
		),
	};
}
