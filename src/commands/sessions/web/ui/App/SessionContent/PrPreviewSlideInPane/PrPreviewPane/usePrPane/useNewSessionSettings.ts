import { useState } from "react";
import type { NewSessionDetails } from "../../../../../../../shared/newSessionDetailsSchema";
import type { NewSessionSettings } from "../../../../../../../shared/newSessionSettingsSchema";
import type { PrPaneOptions } from "../PrPaneOptions";

function initialSettings(
	newSession: NewSessionDetails | undefined,
): NewSessionSettings | undefined {
	// why: a preview that does not say the repo's yolo setting comes from a CLI or daemon that would drop the choices
	if (newSession?.yolo === undefined) return undefined;
	return {
		yolo: newSession.yolo,
		...(newSession.type !== "prompt" && { autoStart: false }),
	};
}

export function useNewSessionSettings(
	newSession: NewSessionDetails | undefined,
	onDecision: PrPaneOptions["onDecision"],
) {
	const [newSessionSettings, setNewSessionSettings] = useState(() =>
		initialSettings(newSession),
	);

	const decideWithSettings: PrPaneOptions["onDecision"] = (decision, details) =>
		onDecision(
			decision,
			newSessionSettings
				? { ...details, newSession: newSessionSettings }
				: details,
		);

	return { newSessionSettings, setNewSessionSettings, decideWithSettings };
}
