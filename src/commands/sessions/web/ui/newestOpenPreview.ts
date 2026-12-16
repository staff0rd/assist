import { sessionOpenPreviews } from "../../shared/sessionOpenPreviews";
import type { SessionInfo } from "./types";

export function newestOpenPreview(session: SessionInfo) {
	return sessionOpenPreviews(session)[0];
}
