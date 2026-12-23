import type { NewSessionSettings } from "../shared/newSessionSettingsSchema";
import type { PrPreview } from "../shared/SessionInfoBase";
import type { Session } from "./types";

function keyOf({ newSession }: PrPreview): string | undefined {
	return newSession && `${newSession.type} ${newSession.repo}`;
}

function keep(
	session: Session,
	preview: PrPreview,
	settings: NewSessionSettings,
): void {
	const key = keyOf(preview);
	if (!key) return;
	session.keptNewSessionSettings = {
		...session.keptNewSessionSettings,
		[key]: settings,
	};
}

function clear(session: Session, preview: PrPreview): void {
	const key = keyOf(preview);
	if (!key || !session.keptNewSessionSettings?.[key]) return;
	const { [key]: _, ...rest } = session.keptNewSessionSettings;
	session.keptNewSessionSettings =
		Object.keys(rest).length > 0 ? rest : undefined;
}

/** The preview, opening with the settings kept for its session type and repo. */
function apply(session: Session, preview: PrPreview): PrPreview {
	const key = keyOf(preview);
	const settings = key && session.keptNewSessionSettings?.[key];
	if (!preview.newSession || !settings) return preview;
	return { ...preview, newSession: { ...preview.newSession, settings } };
}

export const keptNewSessionSettings = { keep, clear, apply };
