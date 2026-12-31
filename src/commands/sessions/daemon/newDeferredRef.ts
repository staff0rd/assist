import { newPreviewRef } from "../shared/newPreviewRef";
import type { Session } from "./types";

export function newDeferredRef(session: Session): string {
	return newPreviewRef(session.deferredCommands?.map((c) => c.ref));
}
