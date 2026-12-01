import { routed } from "./routed";
import { setSessionCwd } from "./setSessionCwd";
import { setYolo } from "./setYolo";
import * as sessionIo from "./writeToSession";

export const sessionSettingHandlers = {
	"set-autoadvance": routed((_client, m, d) =>
		m.update((sessions) =>
			sessionIo.setAutoAdvance(
				sessions,
				d.sessionId as string,
				d.enabled as boolean,
			),
		),
	),
	"set-autoapprove": routed((_client, m, d) =>
		m.update((sessions) =>
			sessionIo.setAutoApprove(
				sessions,
				d.sessionId as string,
				d.enabled as boolean,
			),
		),
	),
	"set-yolo": routed((_client, m, d) => {
		const id = d.sessionId as string;
		const enabled = d.enabled === true;
		m.update((sessions) => setYolo(sessions, id, enabled));
		if (enabled) m.prPreview.answerYolo(id);
	}),
	rename: routed((_client, m, d) =>
		m.setTitle(d.sessionId as string, (d.title as string) ?? ""),
	),
	"set-cwd": routed((_client, m, d) =>
		m.update((sessions) =>
			setSessionCwd(sessions, d.sessionId as string, d.cwd as string),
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
