import { useState } from "react";
import { useKeepNewSessionSettings } from "../../../../../useKeepNewSessionSettings";
import type { NewSessionSettings } from "../../../../../../../shared/newSessionSettingsSchema";
import type { PreviewStartTarget } from "../../../../../../../shared/PreviewDecision";
import type { PrPaneOptions } from "../PrPaneOptions";
import { useBranchCheck } from "./useNewSessionSettings/useBranchCheck";
import { useNewSessionNode } from "./useNewSessionSettings/useNewSessionNode";
import { initialSettings } from "./useNewSessionSettings/initialSettings";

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

	const node = useNewSessionNode(
		settings && newSession,
		sessionId,
		settings?.startOn,
		(startOn) =>
			settings && setNewSessionSettings(withStartOn(settings, startOn)),
	);
	const branchCheck = useBranchCheck(
		newSession?.branch?.name,
		node?.startOn,
		settings?.startOn,
	);
	const newSessionNode = node && { ...node, branchCheck };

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
