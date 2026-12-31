import type { RefineCriterionUpdate } from "../shared/RefineCriterionUpdate";
import type { PrPreview } from "../shared/SessionInfoBase";
import { appendRefineUpdate } from "./appendRefineUpdate";
import { autopilotAnswerPreview } from "./autopilotAnswerPreview";
import type { SessionClient } from "./broadcast";
import type { Session } from "./createSession";
import { chooseNewSessionSettings } from "./chooseNewSessionSettings";
import { clearLostPreviews } from "./clearLostPreviews";
import { closeOwnPreviews } from "./closeOwnPreviews";
import { closeSessionPreviews } from "./closeSessionPreviews";
import { decidePrPreview } from "./decidePrPreview";
import { setPrPreview } from "./setPrPreview";
import { yoloAnswerPreview } from "./yoloAnswerPreview";
import { yoloApprovePreview } from "./yoloApprovePreview";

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
				autopilotAnswerPreview(...open) ||
				yoloAnswerPreview(...open) ||
				yoloApprovePreview(...open),
		);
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

	closeOwn(id: string, previewId?: string): PrPreview[] {
		const session = this.sessions.get(id);
		const closed = session ? closeOwnPreviews(session, previewId) : [];
		if (closed.length > 0) this.notify();
		return closed;
	}

	clearWaiter(client: SessionClient): void {
		clearLostPreviews(this.sessions, this.notify, client);
	}
}
