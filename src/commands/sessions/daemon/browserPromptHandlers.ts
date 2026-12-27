import { sendTo } from "./broadcast";
import { daemonLog } from "./daemonLog";
import { type Handler, routed } from "./routed";

const promptIdOf = ({ prompt }: Record<string, unknown>) =>
	typeof prompt === "string" ? prompt : undefined;

export const browserPromptHandlers: Record<string, Handler> = {
	"browser-prompt": routed((client, m, d) =>
		m.trackers.browserPrompts.open(
			client,
			d.sessionId as string,
			d.wants as string,
			promptIdOf(d),
		),
	),
	"show-browser-prompt": routed((client, m, d) => {
		const id = String(d.sessionId);
		daemonLog(`show-browser-prompt received: id=${id}`);
		void m.trackers.browserPrompts.raise(id, promptIdOf(d)).then((result) =>
			sendTo(client, {
				type: "browser-prompt-shown",
				requestId: d.requestId,
				...result,
			}),
		);
	}),
	"browser-prompt-raised": (client, m, d) =>
		m.trackers.browserPrompts.raises.answer(
			client,
			d.requestId,
			d.ok === true ? { ok: true } : { ok: false, reason: String(d.reason) },
		),
};
