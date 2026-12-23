import { newSessionSettingsSchema } from "../shared/newSessionSettingsSchema";
import type { PrPreview } from "../shared/SessionInfoBase";
import { keptNewSessionSettings } from "./keptNewSessionSettings";
import type { Session } from "./types";

/** Forgets a `new-session` preview's kept settings once it is approved, or keeps those it was rejected with for the revision. */
export function settleNewSessionSettings(
	session: Session,
	preview: PrPreview,
	d: Record<string, unknown>,
): void {
	if (d.decision === "approve") {
		keptNewSessionSettings.clear(session, preview);
		return;
	}
	const settings = newSessionSettingsSchema.safeParse(d.newSession).data;
	if (settings) keptNewSessionSettings.keep(session, preview, settings);
}
