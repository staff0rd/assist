import { useState } from "react";
import type { NewSessionSettings } from "../../../../../../../../shared/newSessionSettingsSchema";
import { useKeepNewSessionSettings } from "../../../../../../useKeepNewSessionSettings";
import type { PrPaneOptions } from "../../PrPaneOptions";
import { initialSettings } from "./initialSettings";

/** The settings chosen in a `new-session` preview; each change is kept by the daemon, to outlast the preview being replaced. */
export function useKeptSettings({
	newSession,
	requestId,
	sessionId,
}: Pick<PrPaneOptions, "newSession" | "requestId" | "sessionId">) {
	const keep = useKeepNewSessionSettings();
	const [settings, setSettings] = useState(() => initialSettings(newSession));

	const setNewSessionSettings = (chosen: NewSessionSettings) => {
		setSettings(chosen);
		if (sessionId) keep(sessionId, requestId, chosen);
	};
	return {
		settings,
		setNewSessionSettings,
		change: (update: (current: NewSessionSettings) => NewSessionSettings) => {
			if (settings) setNewSessionSettings(update(settings));
		},
	};
}
