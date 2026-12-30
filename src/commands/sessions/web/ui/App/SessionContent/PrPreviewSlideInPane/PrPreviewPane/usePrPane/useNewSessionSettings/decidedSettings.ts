import type { HarnessKind } from "../../../../../../../../../../shared/harnesses";
import type { NewSessionSettings } from "../../../../../../../../shared/newSessionSettingsSchema";
import type { PreviewStartTarget } from "../../../../../../../../shared/PreviewDecision";
import { withStartOn } from "./withStartOn";

/** The settings sent with a decision. */
export function decidedSettings(
	decision: "approve" | "reject",
	settings: NewSessionSettings,
	startOn: PreviewStartTarget | undefined,
	harness: HarnessKind | undefined,
): NewSessionSettings {
	const decided = withStartOn(settings, startOn);
	// why: a rejection keeps the pick itself, not what this node runs instead of it
	return decision === "approve" && harness ? { ...decided, harness } : decided;
}
