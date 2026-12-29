import type { NewSessionDetails } from "../../../../../../../../shared/newSessionDetailsSchema";
import type { NewSessionSettings } from "../../../../../../../../shared/newSessionSettingsSchema";

export function initialSettings(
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
