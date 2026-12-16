import { sessionDecisionPreviews } from "../../shared/sessionDecisionPreviews";
import type { SessionInfo } from "./types";

export function newestOpenPreview(session: SessionInfo) {
	return sessionDecisionPreviews(session)[0];
}
