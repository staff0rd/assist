// assist-maintainability-override: 60
import type { HarnessKind } from "../../../shared/harnesses";
import { ActiveSelection } from "./ActiveSelection";
import type { SessionClient } from "./broadcast";
import { notifySessions } from "./notifySessions";
import { SessionIo } from "./SessionIo";
import { daemonPaths } from "./daemonPaths";
import { ClientHub, persistUsagePeak } from "./ClientHub";
import type { AssistSessionMeta } from "./createAssistSession";
import type { Session, SessionInfo } from "./createSession";
import { startAutoUpdate } from "./autoUpdate/startAutoUpdate";
import { ConnectionTrackers } from "./ConnectionTrackers";
import { closeSession } from "./closeSession";
import { drainSessions } from "./drainSessions";
import { flushAfterStatusReport } from "./flushAfterStatusReport";
import { flushAllPhaseActiveMs } from "./flushAllPhaseActiveMs";
import { PrPreviewCoordinator } from "./PrPreviewCoordinator";
import { makeSessionSpawner } from "./makeSessionSpawner";
import { applyUsageRecord, type UsageRecord } from "./applyUsageRecord";
import { makeManagerStatusHandler } from "./makeManagerStatusHandler";
import { type HookStatusReport, setStatusFromHook } from "./setStatusFromHook";
import { restartAndClosePreviews } from "./restartAndClosePreviews";
import type { RestartResult } from "./restartManagedSession";
import { releaseClient } from "./releaseClient";
import { restoreAllSessions } from "./restoreAllSessions";
import type { ServerConflictInfo } from "./serverConflictInfo";
import type { ServerRunMeta } from "./serverRunMeta";
import { runRetry } from "./runRetry";
import { liveServerRun, stopServerSession } from "./liveServerRun";
import { setSessionTitle } from "./setSessionTitle";
import { shutdownSessions } from "./shutdownSessions";
import { toSessionInfo } from "./toSessionInfo";
import { treeSpawnContext } from "./treeSpawnContext";
import { createNodeLinks } from "./links/createNodeLinks";
import type { NodeLinks } from "./links/NodeLinks";
import { replayScrollback } from "./replayScrollback";
import type { SpawnContext } from "./types";
import { addAgentToStream } from "./worktree/addAgentToStream";
import type { AddAgentRequest } from "./worktree/spawnIntoStream";
import {
	type CreateSpawnRequest,
	spawnAssistInTree,
	spawnInTree,
	type TreeSpawnContext,
} from "./worktree/spawnInTree";
import { resumeInTree } from "./worktree/resumeInTree";
import type { RunSpawnRequest } from "./createRunSession";
import { spawnRunInTree } from "./worktree/spawnRunInTree";
import { mergeNodeSessions } from "./mergeNodeSessions";

export class SessionManager {
	private sessions = new Map<string, Session>();
	readonly prPreview = new PrPreviewCoordinator(this.sessions, () =>
		this.notify(),
	);
	// why: dispatch calls active.set() on card click; broadcasts include active.toJSON()
	readonly active = new ActiveSelection(() => this.notify());
	readonly trackers = new ConnectionTrackers(this.sessions, () =>
		this.notify(),
	);
	readonly clients = new ClientHub(
		persistUsagePeak,
		daemonPaths.observedLimits,
	);
	private readonly idCounter = { next: 1 };
	private shuttingDown = false;

	readonly links: NodeLinks = createNodeLinks(this, () => this.notify());

	constructor(private readonly onIdleChange?: (idle: boolean) => void) {}

	addClient(client: SessionClient): void {
		this.clients.add(client);
		this.notify();
		this.links.sendNodes(client);
	}

	replayLocal = (client: SessionClient) =>
		replayScrollback(this.sessions, client);

	replayAll = (client: SessionClient) => {
		this.replayLocal(client);
		this.links.replayScrollback(client);
	};

	removeClient(client: SessionClient): void {
		this.io.viewerLeft(client);
		releaseClient(client, this.clients, this.prPreview, this.trackers);
		this.onIdleChange?.(this.isIdle());
	}

	isIdle = (): boolean => this.sessions.size === 0 && this.clients.size === 0;

	shutdown(): void {
		this.shuttingDown = true;
		shutdownSessions(this.sessions);
	}

	flushActiveMs = (): Promise<void> => flushAllPhaseActiveMs(this.sessions);

	restore(): string[] {
		return restoreAllSessions(this.spawner, {
			sessions: this.sessions,
			clients: this.clients,
			onStatusChange: this.onStatusChange,
			notify: this.notify,
			io: this.io,
		});
	}

	drain = (): number => drainSessions(this.sessions, this.notify);

	private readonly spawner = makeSessionSpawner(
		this.sessions,
		this.clients,
		this.idCounter,
		() => this.onStatusChange,
		() => this.notify(),
	);

	private readonly spawnWith = this.spawner.spawn;

	treeCtx(): TreeSpawnContext {
		return treeSpawnContext(
			this.sessions,
			this.spawnWith,
			this.notify,
			this.clients,
			this.onStatusChange,
		);
	}

	spawn(request: CreateSpawnRequest = {}, context?: SpawnContext): string {
		return spawnInTree(this.treeCtx(), request, context);
	}

	addAgent(targetId: string, request: AddAgentRequest = {}) {
		return addAgentToStream(this.treeCtx(), targetId, request);
	}

	spawnRun(request: RunSpawnRequest, context?: SpawnContext): string {
		return spawnRunInTree(this.sessions, this.spawnWith, request, context);
	}

	liveServerRun(meta: ServerRunMeta, excludeId?: string) {
		return liveServerRun(this.sessions, meta, excludeId);
	}

	spawnAssist(
		assistArgs: string[],
		cwd?: string,
		meta?: AssistSessionMeta,
		context?: SpawnContext,
	): string {
		return spawnAssistInTree(this.treeCtx(), assistArgs, cwd, meta, context);
	}

	resume(
		sessionId: string,
		cwd: string,
		name?: string,
		harness?: HarnessKind,
	): string {
		return resumeInTree(this.treeCtx(), sessionId, cwd, name, harness);
	}

	private readonly onStatusChange = makeManagerStatusHandler(
		this.sessions,
		this,
	);

	readonly io = new SessionIo(
		this.sessions,
		() => this.onStatusChange,
		() => this.notify(),
		this.links,
	);

	retrySession(id: string, replace = false): ServerConflictInfo | null {
		return runRetry(this.sessions, id, replace, {
			clients: this.clients,
			onStatusChange: this.onStatusChange,
			dismiss: this.dismissSession,
			notify: this.notify,
		});
	}

	restart(id: string, fresh = false, keepYolo = false): RestartResult {
		return restartAndClosePreviews(
			this.sessions,
			this.prPreview,
			id,
			this.clients,
			this.onStatusChange,
			this.notify,
			fresh,
			keepYolo,
		);
	}

	dismissSession = (id: string, closeServerRuns = false): void => {
		closeSession(this.sessions, this.prPreview, this.notify, id, false, {
			closeServerRuns,
		});
	};

	startAutoUpdate(): void {
		startAutoUpdate(() => this.treeCtx());
	}

	discardSession = (id: string): void => {
		closeSession(this.sessions, this.prPreview, this.notify, id, true);
	};

	stopSession(id: string): void {
		stopServerSession(this.sessions, id);
	}

	setTitle(id: string, title: string): void {
		this.update((sessions) => setSessionTitle(sessions, id, title));
	}

	update(mutate: (sessions: Map<string, Session>) => boolean): void {
		if (mutate(this.sessions)) this.notify();
	}

	setStatus(report: HookStatusReport): void {
		setStatusFromHook(this.sessions, report, this.notify, this.onStatusChange);
		flushAfterStatusReport(this, report.id);
	}

	/* why: the status line relays token totals keyed by Claude's session id; join
	 * it to the running backlog phase so the spend accumulates against that row. */
	recordUsage(...usage: UsageRecord): void {
		const windows = this.clients.currentWindows();
		applyUsageRecord(this.sessions.values(), windows, this.notify, ...usage);
	}

	hasSession = (id: string): boolean => this.sessions.has(id);
	session = (id: string): Session | undefined => this.sessions.get(id);

	autopilotSessions = (): Session[] =>
		[...this.sessions.values()].filter((s) => s.autopilot);

	localSessions = (): SessionInfo[] =>
		[...this.sessions.values()].map(toSessionInfo);

	listSessions = (): SessionInfo[] =>
		mergeNodeSessions(this.localSessions(), this.links.sessions());

	private readonly notify = (): void => {
		// During shutdown pty exits must not rewrite sessions.json, or the
		// done statuses would erase the metadata that resume needs on restart
		if (this.shuttingDown) return;
		const { sessions, clients, onStatusChange, links, active, notify } = this;
		notifySessions(sessions, clients, onStatusChange, links, active, notify);
		this.onIdleChange?.(this.isIdle());
	};
}
