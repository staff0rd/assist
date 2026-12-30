import type { RefineCriterionUpdate } from "../shared/RefineCriterionUpdate";
import { autoApprovePreview } from "./autoApprovePreview";
import { appendRefineUpdate } from "./appendRefineUpdate";
import { autopilotAnswerPreview } from "./autopilotAnswerPreview";
import type { SessionClient } from "./broadcast";
import type { Session } from "./createSession";
import { chooseNewSessionSettings } from "./chooseNewSessionSettings";
import { closeSessionPreviews } from "./closeSessionPreviews";
import { daemonLog } from "./daemonLog";
import { decidePrPreview } from "./decidePrPreview";
import { setPrPreview } from "./setPrPreview";
import { yoloAnswerPreview } from "./yoloAnswerPreview";

type Msg = Record<string, unknown>;

export class PrPreviewCoordinator {
	constructor(
		private readonly sessions: Map<string, Session>,
		private readonly notify: () => void,
	) {}

	set(client: SessionClient, d: Msg): void {
		setPrPreview(this.sessions, this.notify, client, d);
	}

	decide(d: Msg): void {
		decidePrPreview(this.sessions, this.notify, d);
	}

	chooseSettings(d: Msg): void {
		const session = this.sessions.get(d.sessionId as string);
		if (chooseNewSessionSettings(session, d)) this.notify();
	}

	answerYolo(id: string): void {
		this.answerOpen(
			id,
			(...open) =>
				autopilotAnswerPreview(...open) || yoloAnswerPreview(...open),
		);
	}

	answerAutoApprove(id: string): void {
		this.answerOpen(id, autoApprovePreview);
	}

	private answerOpen(id: string, answer: typeof yoloAnswerPreview): void {
		const session = this.sessions.get(id);
		if (!session) return;
		for (const { preview } of session.openPreviewEntries ?? [])
			answer(this.sessions, this.notify, session, preview);
	}

	appendRefineUpdate(id: string, update: RefineCriterionUpdate) {
		const reply = appendRefineUpdate(this.sessions.get(id), update);
		if (reply.ok) this.notify();
		return reply;
	}

	closeAll(id: string, reason: string): void {
		const session = this.sessions.get(id);
		if (session && closeSessionPreviews(session, reason)) this.notify();
	}

	clearWaiter(client: SessionClient): void {
		for (const session of this.sessions.values()) {
			const open = session.openPreviewEntries ?? [];
			const lost = open.filter((e) => e.waiter === client);
			if (lost.length === 0) continue;
			const rest = open.filter((e) => e.waiter !== client);
			session.openPreviewEntries = rest.length > 0 ? rest : undefined;
			for (const { preview } of lost)
				daemonLog(
					`pr-preview cleared: id=${session.id} requestId=${preview.requestId} (waiting client disconnected)`,
				);
			this.notify();
		}
	}
}
