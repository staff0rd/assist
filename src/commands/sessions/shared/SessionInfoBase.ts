import type { DocsApproval } from "../../docsApproval/docsApprovalSchema";
import type { RefineCriterionUpdate } from "./RefineCriterionUpdate";
import type { Activity } from "../../../shared/emitActivity";
import type { HarnessKind } from "../../../shared/harnesses";
import type { SessionType } from "./deriveHistoryFields";
import type { NewSessionDetails } from "./newSessionDetailsSchema";
import type { PreviewAttachment } from "./PreviewAttachment";
import type { RepoGroup } from "./RepoGroup";
import type { SdkViewState } from "./SdkViewState";
import type { SeedingInstall } from "./SeedingInstall";

/** queued: waiting for the session to go idle; sent: awaiting its verdict. */
export type WrapUpStage = "queued" | "sent";

export type CommandType = "claude" | "run" | "assist";

export type PrPreviewComment = {
	quote: string;
	note: string;
	on?: string;
};

export type PreviewKind =
	| "pr"
	| "backlog-item"
	| "pr-comment"
	| "github-issue"
	| "github-issue-comment"
	| "github-issue-edit"
	| "github-issue-refine"
	| "miro-board"
	| "slack-post"
	| "high-level-review"
	| "show"
	| "ask"
	| "new-session"
	| "question"
	| "check"
	| "design"
	| "rule"
	| "browser-request";

export type PreviewItemType = "story" | "bug";

export type PreviewMetadata = {
	label: string;
	value: string;
	url?: string;
	/** Shown in place of the label, which becomes its tooltip and accessible name. */
	icon?: "blocked";
	/** Strikes the value through, marking it as being removed. */
	struck?: boolean;
};

export type PreviewTitleLink = {
	reference: string;
	url: string;
};

export type PrPreview = {
	requestId: string;
	supersedes?: string;
	title: string;
	titleLink?: PreviewTitleLink;
	body: string;
	/** The saved text `body` replaces; the preview then marks what changed. */
	previousBody?: string;
	prNumber: number | null;
	kind?: PreviewKind;
	itemType?: PreviewItemType;
	/** Set only on a `new-session` preview. */
	newSession?: NewSessionDetails;
	canStart?: boolean;
	startOrigin?: string;
	draft?: boolean;
	reviewAfter?: boolean;
	/** Set only on a Slack thread reply; its presence shows the checkbox. */
	alsoToChannel?: boolean;
	metadata?: PreviewMetadata[];
	screenshots?: PreviewAttachment[];
	refineUpdates?: RefineCriterionUpdate[];
	locateComments?: boolean;
	docsApproval?: DocsApproval;
};

export type BrowserPrompt = { wants: string; since: number };

export type SessionInfoBase = SdkViewState & {
	id: string;
	name: string;
	title?: string;
	generatedTitle?: string;
	subtitle?: string;
	commandType: CommandType;
	harness?: HarnessKind;
	startedAt: number;
	runName?: string;
	server?: boolean;
	port?: number;
	protocol?: "http" | "https";
	urlPath?: string;
	tailscaleUrl?: string;
	remoteOrigin?: string;
	assistArgs?: string[];
	cwd?: string;
	launchedFrom?: string;
	claudeSessionId?: string;
	harnessSessionId?: string;
	repoGroup?: RepoGroup;
	restored?: boolean;
	error?: string;
	activity?: Activity;
	autoAdvance?: boolean;
	autoApprove?: boolean;
	/** Effective yolo state, set only on autopilot sessions and those that offer the Yolo toggle. */
	yolo?: boolean;
	starred?: boolean;
	leftovers?: string[];
	wrapUp?: WrapUpStage;
	usedPct?: number;
	/** The model chosen at launch. */
	model?: string;
	/** The model the harness last reported for the main conversation. */
	reportedModel?: string;
	design?: boolean;
	/** Open decision previews, newest first. */
	openPreviews?: PrPreview[];
	/** The newest open preview, else the show; kept for views not yet on `openPreviews`. */
	pendingPrPreview?: PrPreview;
	pendingShow?: PrPreview;
	highLevelReviewHead?: string;
	resumedOverPreviews?: string[];
	undurable?: { reason: string; removesTree?: boolean };
	joinable?: boolean;
	closing?: boolean;
	verifying?: boolean;
	/** The newest prompt in Firefox that an `assist browser` command from this session is blocked on. */
	browserPrompt?: BrowserPrompt;
	seeding?: string;
	seedingInstall?: SeedingInstall;
	lastUserMessage?: string;
	lastAssistantMessage?: string;
	lastEchoAt?: string;
	transcriptRevision?: number;
	sdk?: boolean;
	cols?: number;
	rows?: number;
	activeViewer?: string;
	activeViewerNode?: string;
	promptIssue?: string;
	promptPr?: number;
	promptType?: SessionType;
	node?: string;
	transfer?: SessionTransfer;
};

export type SessionTransferStage = "snapshotting" | "launching";

export type SessionTransfer = {
	target: string;
	stage?: SessionTransferStage;
	error?: string;
	queued?: { cwd?: string };
};
