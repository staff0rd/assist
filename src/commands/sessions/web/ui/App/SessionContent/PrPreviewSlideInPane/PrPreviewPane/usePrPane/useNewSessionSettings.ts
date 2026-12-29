import { useState } from "react";
import { useKeepNewSessionSettings } from "../../../../../useKeepNewSessionSettings";
import type { NewSessionDetails } from "../../../../../../../shared/newSessionDetailsSchema";
import type { NewSessionSettings } from "../../../../../../../shared/newSessionSettingsSchema";
import type { PreviewStartTarget } from "../../../../../../../shared/PreviewDecision";
import type { PrPaneOptions } from "../PrPaneOptions";
import { useNewSessionNode } from "./useNewSessionSettings/useNewSessionNode";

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

function withStartOn(
	{ startOn: _, ...settings }: NewSessionSettings,
	startOn: PreviewStartTarget | undefined,
): NewSessionSettings {
	return startOn ? { ...settings, startOn } : settings;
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

	const newSessionNode = useNewSessionNode(
		settings && newSession,
		sessionId,
		settings?.startOn,
		(startOn) =>
			settings && setNewSessionSettings(withStartOn(settings, startOn)),
	);

	const decideWithSettings: PrPaneOptions["onDecision"] = (decision, details) =>
		onDecision(
			decision,
			settings
				? {
						...details,
						newSession: withStartOn(settings, newSessionNode?.startOn),
					}
				: details,
		);

	return {
		newSessionSettings: settings,
		setNewSessionSettings,
		newSessionNode,
		decideWithSettings,
	};
}
