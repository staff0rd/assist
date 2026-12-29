import { announceReviewYolo } from "./announceReviewYolo";
import { routed } from "./routed";
import { setAutoAdvance } from "./setAutoAdvance";
import { setLeftovers } from "./setLeftovers";
import { setSessionCwd } from "./setSessionCwd";
import { sessionYolo } from "./sessionYolo";
import { setYolo } from "./setYolo";
import * as sessionIo from "./writeToSession";

export const sessionSettingHandlers = {
	"set-autoadvance": routed((_client, m, d) =>
		m.update((sessions) =>
			setAutoAdvance(sessions, d.sessionId as string, d.enabled as boolean),
		),
	),
	"set-autoapprove": routed((_client, m, d) => {
		const id = d.sessionId as string;
		const enabled = d.enabled === true;
		m.update((sessions) => sessionIo.setAutoApprove(sessions, id, enabled));
		if (enabled) m.prPreview.answerAutoApprove(id);
	}),
	"set-yolo": routed((_client, m, d) => {
		const id = d.sessionId as string;
		const enabled = d.enabled === true;
		const before = m.session(id);
		const wasEnabled = before ? sessionYolo(before) : false;
		m.update((sessions) => setYolo(sessions, id, enabled));
		if (enabled) m.prPreview.answerYolo(id);
		announceReviewYolo(m, id, wasEnabled, enabled);
	}),
	rename: routed((_client, m, d) =>
		m.setTitle(d.sessionId as string, (d.title as string) ?? ""),
	),
	"set-cwd": routed((_client, m, d) =>
		m.update((sessions) =>
			setSessionCwd(sessions, d.sessionId as string, d.cwd as string),
		),
	),
	"set-leftovers": routed((_client, m, d) =>
		m.update((sessions) =>
			setLeftovers(
				sessions,
				d.sessionId as string,
				Array.isArray(d.leftovers)
					? d.leftovers.filter((i): i is string => typeof i === "string")
					: [],
			),
		),
	),
	"set-starred": routed((_client, m, d) =>
		m.update((sessions) =>
			sessionIo.setStarred(
				sessions,
				d.sessionId as string,
				d.starred as boolean,
			),
		),
	),
};
