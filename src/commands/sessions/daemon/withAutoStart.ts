import type { PrPreview } from "../shared/SessionInfoBase";
import type { Session } from "./createSession";

type Msg = Record<string, unknown>;

/** Makes an approval in an Auto start session start the run, on the session's yolo setting, unless the decision already chose whether to start. */
export function withAutoStart(
	session: Session,
	preview: PrPreview,
	d: Msg,
): Msg {
	if (
		!session.autoApprove ||
		!preview.canStart ||
		d.decision !== "approve" ||
		d.autostart !== undefined
	)
		return d;
	return { ...d, autostart: true, startYolo: session.yolo };
}
