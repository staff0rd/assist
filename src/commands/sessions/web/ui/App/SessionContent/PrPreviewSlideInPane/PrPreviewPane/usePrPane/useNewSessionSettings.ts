import { useState } from "react";
import { useKeepNewSessionSettings } from "../../../../../useKeepNewSessionSettings";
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
		...newSession.settings,
	};
}

export function useNewSessionSettings(
	{
		newSession,
		requestId,
		sessionId,
	}: Pick<PrPaneOptions, "newSession" | "requestId" | "sessionId">,
	onDecision: PrPaneOptions["onDecision"],
) {
	const keep = useKeepNewSessionSettings();
	const [settings, setSettings] = useState(() => initialSettings(newSession));

	const setNewSessionSettings = (chosen: NewSessionSettings) => {
		setSettings(chosen);
		if (sessionId) keep(sessionId, requestId, chosen);
	};

	const decideWithSettings: PrPaneOptions["onDecision"] = (decision, details) =>
		onDecision(
			decision,
			settings ? { ...details, newSession: settings } : details,
		);

	return {
		newSessionSettings: settings,
		setNewSessionSettings,
		decideWithSettings,
	};
}
