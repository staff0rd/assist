import { newSessionSettingsSchema } from "../shared/newSessionSettingsSchema";
import type { Session } from "./createSession";
import { findOpenPreview } from "./findOpenPreview";
import { keptNewSessionSettings } from "./keptNewSessionSettings";

/** Keeps the switches set in an open `new-session` preview, so they outlast it being replaced; returns whether anything changed. */
export function chooseNewSessionSettings(
	session: Session | undefined,
	d: Record<string, unknown>,
): boolean {
	const entry = findOpenPreview(session, d.requestId);
	const settings = newSessionSettingsSchema.safeParse(d.settings).data;
	if (!session || !entry?.preview.newSession || !settings) return false;
	keptNewSessionSettings.keep(session, entry.preview, settings);
	entry.preview = keptNewSessionSettings.apply(session, entry.preview);
	return true;
}
