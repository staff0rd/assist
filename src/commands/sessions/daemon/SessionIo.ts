import { bindDrivenConversation } from "./bindDrivenConversation";
import type { SessionClient } from "./broadcast";
import type { ViewerClaim } from "./claimViewer";
import { findDocsSession } from "./findDocsSession";
import type { WriteTarget } from "./lastWriteTimes";
import type { NodeLinks } from "./links/NodeLinks";
import { releaseViewer } from "./releaseViewer";
import type { OnStatusChange, Session } from "./types";
import { resizeAndNotify } from "./resizeAndNotify";
import type { ResizeViewer } from "./resizeSession";
import { flushPendingPrompts } from "./flushPendingPrompts";
import { type SessionSender, sessionSender } from "./sessionSender";
import { typeKeysIntoSession } from "./typeKeysIntoSession";
import { typePromptIntoSession } from "./typePromptIntoSession";
import { type TypePromptReply, typePromptReply } from "./typePromptReply";
import { ViewerConnections } from "./ViewerConnections";
import { writeToSession } from "./writeToSession";

export class SessionIo {
	private readonly viewers = new ViewerConnections();

	constructor(
		private readonly sessions: Map<string, Session>,
		private readonly onStatusChange: () => OnStatusChange,
		private readonly notify: () => void,
		private readonly links: NodeLinks,
	) {}

	rebind = (session: Session, conversationId: string): void =>
		bindDrivenConversation(
			session,
			conversationId,
			this.notify,
			this.onStatusChange(),
		);

	trackViewer(client: SessionClient, d: Record<string, unknown>): void {
		if (typeof d.viewerId !== "string") return;
		this.viewers.track(client, d.viewerId);
		d.viewerNode ??= this.links.localNode();
	}

	viewerLeft(client: SessionClient, viewerId?: string): void {
		let released = false;
		for (const id of this.viewers.releaseUnheld(client, viewerId)) {
			released = releaseViewer(this.sessions, id) || released;
			this.links.viewerLeft(client, id);
		}
		if (released) this.notify();
	}

	write(id: string, data: string, viewer: ViewerClaim): void {
		writeToSession(this.sessions, id, data, this.onStatusChange(), {
			...viewer,
			onClaim: this.notify,
		});
	}

	typePrompt(id: string, text: string): TypePromptReply {
		const result = typePromptIntoSession(
			this.sessions,
			id,
			text,
			this.writeAsDaemon,
		);
		if ("queued" in result && result.queued) this.notify();
		return typePromptReply(id, result);
	}

	sender(id: string): SessionSender | undefined {
		return sessionSender(this.sessions, id);
	}

	typeKeys(id: string, keys: string): TypePromptReply {
		return typeKeysIntoSession(this.sessions, id, keys, this.writeAsDaemon);
	}

	async typePromptToLastWriter(
		target: WriteTarget,
		text: string,
	): Promise<TypePromptReply> {
		const id = await findDocsSession(this.sessions, target);
		if (!id)
			return {
				ok: false,
				message: `No live agent session shares a directory with the server for ${target.file} or has written anything in ${target.within}`,
			};
		return this.typePrompt(id, text);
	}

	flushPendingPrompts(id: string): void {
		if (flushPendingPrompts(this.sessions.get(id), this.writeAsDaemon))
			this.notify();
	}

	private readonly writeAsDaemon = (id: string, data: string) =>
		this.write(id, data, {});

	resize(id: string, cols: number, rows: number, viewer?: ResizeViewer): void {
		resizeAndNotify(this.sessions, { id, cols, rows }, this.notify, viewer);
	}
}
