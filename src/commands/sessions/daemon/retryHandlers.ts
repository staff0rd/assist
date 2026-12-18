import { sendTo } from "./broadcast";
import { restartHandler } from "./restartHandler";
import { type Handler, routed } from "./routed";

export const retryHandlers: Record<string, Handler> = {
	retry: routed((client, m, d) => {
		const conflict = m.retrySession(d.sessionId as string, d.replace === true);
		if (conflict)
			sendTo(client, {
				type: "run-conflict",
				sessionId: d.sessionId,
				existing: conflict,
			});
	}),
	"start-over": restartHandler(true),
	restart: restartHandler(false),
};
