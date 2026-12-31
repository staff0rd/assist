import type { HarnessKind } from "../../../shared/harnesses";
import type { RateLimits } from "../../../shared/RateLimits";
import { handleAutoUpdate } from "./autoUpdate/handleAutoUpdate";
import { handleAutoUpdateControl } from "./autoUpdate/handleAutoUpdateControl";
import { autopilotHandlers } from "./autopilot/autopilotHandlers";
import { sendTo } from "./broadcast";
import { browserPromptHandlers } from "./browserPromptHandlers";
import { dashboardPeerHandlers } from "./dashboardPeerHandlers";
import { handleHelloRequest } from "./handleHelloRequest";
import { handleDashboardOpened } from "./handleDashboardOpened";
import { handleDequeue } from "./handleDequeue";
import { handleReadContext } from "./handleReadContext";
import { handleRewind } from "./handleRewind";
import { handleInterrupt } from "./handleInterrupt";
import { handleSdkLaunch } from "./sdk/handleSdkLaunch";
import { handleSdkShell } from "./shell/handleSdkShell";
import { handleSdkShellStop } from "./shell/handleSdkShellStop";
import { handleSdkShellDiscard } from "./shell/handleSdkShellDiscard";
import { handleWebLog } from "./handleWebLog";
import { handleSearchHistory } from "./historySearch/handleSearchHistory";
import { creator } from "./creator";
import { daemonLog } from "./daemonLog";
import { handleSessionLive } from "./handleSessionLive";
import { handleCodexUsage } from "./handleCodexUsage";
import { handleCreateRun } from "./handleCreateRun";
import { handleDismiss } from "./handleDismiss";
import { handleOutputRequest } from "./handleOutputRequest";
import { handleReloadLinks } from "./handleReloadLinks";
import { handleResolveBranch } from "./handleResolveBranch";
import { handleRestartWebServer } from "./handleRestartWebServer";
import { handleSessionQueued } from "./handleSessionQueued";
import { handleSessionYolo } from "./handleSessionYolo";
import { handleSetStatus } from "./handleSetStatus";
import { handleSubscribeLogs } from "./handleSubscribeLogs";
import { handleTailscaleUrl } from "./handleTailscaleUrl";
import { inboxHandlers } from "./inbox/inboxHandlers";
import { handleSwitchSession } from "./handleSwitchSession";
import { handleUserActivity } from "./handleUserActivity";
import { lifecycleHandlers } from "./lifecycleHandlers";
import { pinHandlers } from "./pins/pinHandlers";
import { previewHandlers } from "./previewHandlers";
import { promptHandlers } from "./promptHandlers";
import { retryHandlers } from "./retryHandlers";
import { type Handler, routed } from "./routed";
import { viewerHandlers } from "./viewerHandlers";
import { sessionSettingHandlers } from "./sessionSettingHandlers";
import { spawnAssistCreate } from "./spawnAssistCreate";
import { spawnCreate } from "./spawnCreate";
import { transferHandlers } from "./transfer/transferHandlers";

export type { Msg } from "./routed";

export const messageHandlers: Record<string, Handler> = {
	ping: (client) => sendTo(client, { type: "pong", pid: process.pid }),
	"subscribe-logs": handleSubscribeLogs,
	"restart-webserver": handleRestartWebServer,
	"web-log": handleWebLog,
	hello: handleHelloRequest,
	output: handleOutputRequest,
	nodes: (client, m) => m.links.sendNodes(client),
	"auto-update": handleAutoUpdate,
	"auto-update-control": handleAutoUpdateControl,
	"search-history": (client, _m, d) => handleSearchHistory(client, d),
	...inboxHandlers,
	...autopilotHandlers,
	"reload-links": handleReloadLinks,
	create: creator(true, spawnCreate),
	"resolve-branch": handleResolveBranch,
	"create-run": handleCreateRun,
	"create-assist": creator(true, spawnAssistCreate),
	resume: creator(false, (m, d) =>
		m.resume(
			d.sessionId as string,
			d.cwd as string,
			d.name as string | undefined,
			d.harness as HarnessKind | undefined,
		),
	),
	...lifecycleHandlers,
	drain: (client, m) => sendTo(client, { type: "drained", count: m.drain() }),
	limits: (_client, m, d) => m.clients.updateLimits(d.rateLimits as RateLimits),
	usage: (_client, m, d) =>
		m.recordUsage(
			d.claudeSessionId as string,
			d.transcriptPath as string | undefined,
			d.usedPct as number | undefined,
		),
	"codex-usage": handleCodexUsage,
	...viewerHandlers,
	...pinHandlers,
	...promptHandlers,
	"sdk-launch": handleSdkLaunch,
	"sdk-shell": handleSdkShell,
	"sdk-shell-stop": handleSdkShellStop,
	"sdk-shell-discard": handleSdkShellDiscard,
	...retryHandlers,
	dismiss: handleDismiss,
	discard: routed((_client, m, d) => m.discardSession(d.sessionId as string)),
	stop: routed((_client, m, d) => m.stopSession(d.sessionId as string)),
	interrupt: handleInterrupt,
	dequeue: handleDequeue,
	rewind: handleRewind,
	"read-context": handleReadContext,
	...transferHandlers,
	...sessionSettingHandlers,
	"set-active": (_client, m, d) =>
		m.active.set(d.cwd as string, d.sessionId as string),
	"set-status": handleSetStatus,
	"verify-started": routed((client, m, d) =>
		m.trackers.verify.start(client, d.sessionId as string),
	),
	"tailscale-url": handleTailscaleUrl,
	...browserPromptHandlers,
	"session-yolo": handleSessionYolo,
	"session-live": handleSessionLive,
	"session-queued": handleSessionQueued,
	...previewHandlers,
	"user-activity": handleUserActivity,
	"dashboard-opened": handleDashboardOpened,
	"switch-session": handleSwitchSession,
	...dashboardPeerHandlers,
	"ui-status": (_client, _m, d) =>
		daemonLog(`ui rendered: id=${d.sessionId} status=${d.status}`),
};
