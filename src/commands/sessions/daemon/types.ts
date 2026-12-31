import type { FSWatcher } from "node:fs";
import type { Activity } from "../../../shared/emitActivity";
import type { SessionProcess } from "../../../shared/harnessAdapters/types";
import type { HarnessKind } from "../../../shared/harnesses";
import type { SessionClient } from "./broadcast";
import type {
	BrowserPrompt,
	CommandType,
	WrapUpStage,
	PrPreview,
	SessionInfoBase,
	SessionTransfer,
} from "../shared/SessionInfoBase";
import type { NewSessionSettings } from "../shared/newSessionSettingsSchema";
import type { SdkViewState } from "../shared/SdkViewState";
import type { SeedingInstall } from "../shared/SeedingInstall";
import type { ScreenMirror } from "./createScreenMirror";
import type { PendingDeferredCommand } from "./pendingDeferredCommandSchema";
import type { TitleScan } from "./TitleScan";
import type { SessionInterruption } from "./SessionInterruption";
import type { StateWatcher } from "./worktree/watchGitState";

type WrapUp = { stage: WrapUpStage; prompt: string };

export type OpenPreview = {
	preview: PrPreview;
	previewKey?: string;
	/** The reference the agent was given for this preview. */
	ref?: string;
	taskId?: string;
	waiter?: SessionClient;
	/** Position (0 = newest) a preview reopened after a daemon restart held before it. */
	restoredRank?: number;
};

export type SessionStatus =
	| "running"
	| "waiting"
	| "done"
	| "error"
	| "stopped"
	| "parked";

export type OnStatusChange = (
	session: Session,
	status: SessionStatus,
	exitCode?: number,
) => void;

export type SpawnContext = {
	launchedFrom?: string;
	yolo?: boolean;
	/** The autopilot run's root session id, or true for the root itself. */
	autopilot?: string | true;
};

export type SpawnSession = (
	create: (id: string) => Session,
	context?: SpawnContext,
) => string;

/** What a user's restart changed when it switched yolo off, kept until the new process starts. */
export type RestartYoloOff = {
	previous: boolean | undefined;
	resumePrompt?: string;
};

type PendingRestart = (() => void) & { yoloOff?: RestartYoloOff };

export type Session = SdkViewState & {
	id: string;
	name: string;
	title?: string;
	generatedTitle?: string;
	titleGenerationStarted?: boolean;
	titleScan?: TitleScan;
	subtitle?: string;
	commandType: CommandType;
	harness?: HarnessKind;
	status: SessionStatus;
	startedAt: number;
	runningMs: number;
	runningSince: number | null;
	waitingSince: number | null;
	pty: SessionProcess | null;
	scrollback: string;
	screen?: ScreenMirror;
	runName?: string;
	runArgs?: string[];
	assistArgs?: string[];
	server?: boolean;
	serverPort?: number;
	serverProtocol?: "http" | "https";
	serverPath?: string;
	/** The address `assist run` confirmed for this launch, without the path. */
	serverTailscaleUrl?: string;
	serverOrigin?: string;
	serverGroup?: string;
	stopping?: boolean;
	closing?: boolean;
	closeGrace?: { cancel: () => void };
	cwd?: string;
	launchedFrom?: string;
	claudeSessionId?: string;
	harnessSessionId?: string;
	initialPrompt?: string;
	restored?: boolean;
	interrupted?: SessionInterruption;
	error?: string;
	/** Set once a turn ran to completion (running → waiting). */
	turnCompleted?: boolean;
	discoverOnRestore?: boolean;
	activity?: Activity;
	activityWatcher?: FSWatcher;
	transcriptWatcher?: FSWatcher;
	gitWatcher?: StateWatcher;
	watchedTranscriptId?: string;
	worktree?: { path: string; clone: string };
	releasedFromClone?: string;
	undurable?: { reason: string; removesTree?: boolean };
	transcriptPath?: string;
	transcriptPathKey?: string;
	transcriptFingerprint?: string;
	transcriptRevision?: number;
	lastUserMessage?: string;
	lastAssistantMessage?: string;
	lastEchoAt?: string;
	permissionActive?: boolean;
	pendingSubmit?: { fingerprint?: string; cancel: () => void };
	pendingPrompts?: string[];
	pendingDeferredResults?: string[];
	/** Told to the agent once, beside the next message it receives. */
	closedPreviewNotes?: string[];
	deferredCommands?: PendingDeferredCommand[];
	/** When the current run of SDK background tasks began. */
	sdkBackgroundTasksSince?: number;
	autoAdvance?: boolean;
	autoApprove?: boolean;
	yolo?: boolean;
	/** Root session id of the autopilot run this session belongs to. */
	autopilot?: string;
	/** An autopilot root the user restarted after its run finished, so autopilot leaves it open. */
	userRestarted?: boolean;
	starred?: boolean;
	leftovers?: string[];
	pendingWrapUp?: WrapUp;
	divergenceEscalation?: boolean;
	design?: boolean;
	auto?: boolean;
	/** The launch choice, replayed on resume; `reportedModel` is what actually runs. */
	model?: string;
	reportedModel?: string;
	verifying?: boolean;
	browserPrompt?: BrowserPrompt;
	reviewStarted?: boolean;
	usageSeeded?: boolean;
	/** Previews open as tabs (decisions and shows), newest first. */
	openPreviewEntries?: OpenPreview[];
	highLevelReviewHead?: string;
	/** Switch settings last chosen in a `new-session` preview not yet approved, by session type and repo. */
	keptNewSessionSettings?: Record<string, NewSessionSettings>;
	resumedOverPreviews?: string[];
	/** Tab positions (0 = newest) of the previews reopened deferred commands have yet to reopen, by previewKey. */
	restoredPreviewRanks?: Record<string, number>;
	pendingRestart?: PendingRestart;
	pendingDismiss?: () => void;
	pendingStart?: () => Session["pty"];
	/** A held start that will run as a daemon-driven session, so views treat it as one before its process exists. */
	drivenStart?: boolean;
	awaitingSeed?: boolean;
	seeding?: string;
	seedingInstall?: SeedingInstall;
	cols?: number;
	rows?: number;
	activeViewer?: string;
	activeViewerNode?: string;
	activeViewerApp?: boolean;
	usedPct?: number;
	activeMsFlushedForStretch?: { since: number; ms: number };
	activeMsFlushChain?: Promise<void>;
	transfer?: SessionTransfer;
};

export type SessionInfo = SessionInfoBase & {
	status: string;
	runningMs: number;
	runningSince: number | null;
	waitingSince: number | null;
	runArgs?: string[];
};
