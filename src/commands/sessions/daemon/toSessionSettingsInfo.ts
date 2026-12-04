import type { Session, SessionInfo } from "./createSession";
import { toSessionYolo } from "./toSessionYolo";

export function toSessionSettingsInfo(
	session: Session,
): Pick<
	SessionInfo,
	"autoAdvance" | "autoApprove" | "yolo" | "starred" | "leftovers"
> {
	return {
		autoAdvance: session.autoAdvance,
		autoApprove: session.autoApprove,
		yolo: toSessionYolo(session),
		starred: session.starred,
		leftovers: session.leftovers,
	};
}
