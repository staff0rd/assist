import type { SessionInfo } from "./types";

export function sessionModel(session: SessionInfo): string | undefined {
	return session.reportedModel ?? session.model;
}
