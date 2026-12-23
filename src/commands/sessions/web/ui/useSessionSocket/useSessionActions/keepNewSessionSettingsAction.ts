import type { KeepNewSessionSettings } from "../../useKeepNewSessionSettings";

export function keepNewSessionSettingsAction(
	send: (msg: object) => boolean,
): KeepNewSessionSettings {
	return (sessionId, requestId, settings) => {
		send({ type: "new-session-settings", sessionId, requestId, settings });
	};
}
