import type { NewSessionSettings } from "../../../../../../../../shared/newSessionSettingsSchema";
import type { PreviewStartTarget } from "../../../../../../../../shared/PreviewDecision";

export function withStartOn(
	{ startOn: _, ...settings }: NewSessionSettings,
	startOn: PreviewStartTarget | undefined,
): NewSessionSettings {
	return startOn ? { ...settings, startOn } : settings;
}
