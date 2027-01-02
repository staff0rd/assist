import type { ConsoleEntry } from "../consoleCapture/types";
import type { MouseGesture, MouseTarget } from "./scanBadge/MouseTarget";
import type { Point } from "./scanBadge/pointOnGlide";

export type InspectQuery = { selector: string } | { text: string };

export type ConsoleRequest = {
	op: "console";
	url?: string;
	all?: boolean;
	sinceMs?: number;
	grep?: string;
	limit?: number;
};

export type ActionRequest =
	| { op: "click"; url?: string; ref: string }
	| TypeRequest
	| UploadRequest;

export type AimRequest = { op: ActionRequest["op"]; ref: string };

/** Where an action in an embedded page lands: `target` is within that page, whose top left corner is at `origin` on the screen. */
export type Aim = { origin: Point; target: MouseTarget; gesture: MouseGesture };

export type TypeRequest = {
	op: "type";
	url?: string;
	ref: string;
	text: string;
	submit?: boolean;
};

export type UploadRequest = {
	op: "upload";
	url?: string;
	ref?: string;
	name: string;
	mime: string;
	base64: string;
};

export type SigninField = "username" | "password" | "code";

/** Fields named by ref, to use instead of the ones detected. */
export type SigninRefs = {
	usernameRef?: string;
	passwordRef?: string;
	codeRef?: string;
};

/** Credentials for the sign-in form of the tab, or of the iframe at `frame`, filled only while that page is on `host`. Without `host` nothing is filled and the reply names the page's host. Never log or echo the values. */
export type SigninRequest = {
	op: "signin";
	url?: string;
	host?: string;
	frame?: string;
} & SigninRefs &
	Partial<Record<SigninField, string>>;

export type SigninResult = { host: string; filled: SigninField[] };

/** What the user typed for a sign-in. Never log, echo or store the values. */
export type SigninValues = Partial<Record<SigninField, string>>;

/** Asks the user, in the session's preview pane, for the sign-in details of the page the tab is on, or of the page embedded by the iframe at `frame`. */
export type SigninFormRequest = {
	op: "signin-form";
	url?: string;
	frame?: string;
	/** The 1Password item for the pane to offer first. It does not go to Firefox. */
	item?: string;
} & SigninRefs;

/** `moved`: the tab went to a site assist cannot check. `unclear`: the page shows neither a field to fill nor anything that proves the sign-in worked. */
type SigninEnd =
	| { outcome: "signed-in" | "unclear" }
	| { outcome: "moved"; to: string };

export type SigninFormResult = { host: string } & (
	| SigninEnd
	| { outcome: "declined" }
);

/** What became of a submitted form. `next`: the site took it and now asks for `fields`. `refused`: it still asks for `fields`, having been sent `sent`. */
export type SigninOutcome =
	| SigninEnd
	| { outcome: "next"; fields: SigninField[]; page: SigninPage }
	| {
			outcome: "refused";
			fields: SigninField[];
			page: SigninPage;
			sent: SigninField[];
	  };

/** One step of a sign-in form, taken in the page itself. `start` looks at the page with the fields that the refs name. `fill` types only while the page is on `origin` and shows all of `fields`. */
export type SigninStepRequest = { op: "signin-step" } & (
	| ({ step: "start" } & SigninRefs)
	| { step: "look" | "send" }
	| { step: "clear"; fields: SigninField[] }
	| ({ step: "fill"; origin: string; fields: SigninField[] } & SigninValues)
);

export type SigninPage = {
	origin: string;
	host: string;
	fields: SigninField[];
	/** Tells the page's username field from one on another page. */
	usernameBox?: string;
	/** Whether it reads like a step of a sign-in even with no field to fill. */
	midway: boolean;
};

/** The page to sign in to: the tab's, or the one embedded in it as `frameId`. */
export type SigninTarget = { tabId: number; frameId?: number };

/** What the preview pane asks the user for. */
export type SigninAsk = {
	host: string;
	fields: SigninField[];
	/** Not on the page yet, so the user may leave them empty. */
	later?: SigninField[];
	/** Why the user is asked again. */
	problem?: string;
};

export type ReadRequest = {
	op: "read";
	url?: string;
	interactive?: boolean;
	frame?: string;
};

type NavigateRequest = { op: "navigate"; url?: string; to: string };

/** A configured login, whose container belongs to the 1Password item with `itemId`; `name` only labels it. */
export type TabLogin = { name: string; itemId: string };

export type LoginContainer = TabLogin & { cookieStoreId: string };

/** `open-login` is not a field on `open`, which an older web server would drop and open the page without the login. */
export type TabsAction =
	| { action: "list" }
	| { action: "open"; to: string }
	| { action: "open-login"; to: string; login: TabLogin }
	| { action: "close"; tabId: number }
	| { action: "focus"; tabId: number }
	| { action: "remove-login"; cookieStoreId: string };

export type TabsRequest = { op: "tabs" } & TabsAction;

type OpRequest =
	| { op: "status"; url?: string }
	| { op: "snapshot"; url?: string }
	| ({ op: "inspect"; url?: string } & InspectQuery)
	| { op: "run"; url?: string; code: string }
	| ReadRequest
	| { op: "find"; url?: string; query: string }
	| { op: "screenshot"; url?: string }
	| TabsRequest
	| ConsoleRequest
	| ActionRequest
	| SigninRequest
	| SigninFormRequest
	| NavigateRequest;

export type BrowserRequest = OpRequest & {
	doing?: string;
	/** Its prompts have no time limit, because it runs in a session, which shows them in its preview pane. */
	untilAnswered?: boolean;
};

export type BrowserOp = BrowserRequest["op"];

export type InspectMatch = {
	chain: string[];
	text: string;
	width: number;
	height: number;
};

export type InspectResult = { matches: InspectMatch[]; total: number };

export type SiteAccess = "granted" | "not granted" | "unsupported";

export type ProbeResults = {
	/** `noWindow` when the session has not opened a window yet, so there is no tab to report on. */
	status: {
		contentScript: boolean;
		siteAccess?: SiteAccess;
		noWindow?: boolean;
		/** Whether Firefox has granted every site, which screenshots and allowing a site from outside Firefox need. Older extensions leave it out. */
		allSites?: boolean;
		/** Whether a screenshot asks only for the site. Older extensions leave it out, and can ask for screenshots too. */
		screenshotsFollowSite?: boolean;
		login?: TabLogin;
		/** Read only by an older assist. */
		signinForm?: boolean;
		/** Whether it takes a whole sign-in from the preview pane, over several pages. Older extensions leave it out. */
		signinSteps?: boolean;
	};
	snapshot: { html: string };
	inspect: InspectResult;
	run: RunOutcome;
	console: ConsoleResult;
	read: ReadResult;
	find: ReadResult;
	screenshot: ScreenshotResult;
	tabs: TabsResult;
	click: ActionResult;
	type: ActionResult;
	upload: ActionResult;
	navigate: ActionResult;
	signin: SigninResult;
	"signin-form": SigninFormResult;
};

type ActionResult = Record<never, never>;

type ReadResult = { tree: string };

export type EmbeddedFrame = {
	frameId: number;
	src: string;
	ref: string;
	iframe: string;
	listed: boolean;
	line: number;
	depth: number;
	childDepth: number;
};

export type PageRead = {
	lines: string[];
	dropped: number;
	frames: EmbeddedFrame[];
};

type ScreenshotResult = { png: string };

export type TabSummary = {
	id: number;
	active: boolean;
	windowId?: number;
	title?: string;
	url?: string;
	login?: string;
};

/** `containers` is each login's container, or false when the extension may not use them. Older extensions answer true, or leave it out when they cannot open containers. */
type TabsResult = {
	tabs: TabSummary[];
	containers?: LoginContainer[] | boolean;
};

export type ConsoleResult = { recording: boolean; entries: ConsoleEntry[] };

export type RunOutcome =
	| { outcome: "ran"; value: string; allowance?: RunAllowance }
	| { outcome: "error"; error: string; allowance?: RunAllowance }
	| { outcome: "moved"; host: string }
	| { outcome: "declined" }
	| { outcome: "timeout" };

export type RunAllowance = { host: string; endsAt: number };

/** `closed` only comes from the preview pane, closed without deciding. */
export type RunDecision = "run" | "allow" | "declined" | "timeout" | "closed";

export type RunApproval = { decision: RunDecision; host: string };

export type BrowserReply<O extends BrowserOp = BrowserOp> =
	| { ok: true; result: { tabUrl: string } & ProbeResults[O] }
	| { ok: false; error: string; tabUrl?: string };

export type ProbeAnswer = {
	running: true;
	error?: string;
	result?:
		| ProbeResults["snapshot"]
		| InspectResult
		| ReadResult
		| PageRead
		| ActionResult
		| SigninResult
		| SigninPage
		| RunApproval;
};

export type RaiseOffer = { marker: string; shownWindowId?: number };

/** Whose window a command is limited to. Commands run outside a session share one. */
export type WindowOwner = { session?: string };

/** `owner` is left out when the command names its browser, which reaches every window. */
export type BrowserRelayRequest = BrowserRequest & {
	type: "request";
	id: string;
	owner?: WindowOwner;
	raise?: RaiseOffer;
};

export type BrowserRaisedMessage = { type: "raised"; id: string; ok: boolean };

/** Asks the extension to bring the prompt that the request `prompt` waits on to the front. */
export type ShowPromptMessage = {
	type: "show-prompt";
	id: string;
	prompt: string;
	raise?: RaiseOffer;
};

/** `allow` is for site prompts, `run` and `allow-hour` for scripts. `close` leaves the request unanswered. */
export type PromptAnswer = "allow" | "run" | "allow-hour" | "deny" | "close";

/** Answers the prompt that the request `prompt` waits on, without a click in Firefox. */
export type AnswerPromptMessage = {
	type: "answer-prompt";
	id: string;
	prompt: string;
	answer: PromptAnswer;
};

/** Fills and submits the sign-in form that the request `prompt` waits on. */
export type SubmitSigninMessage = {
	type: "submit-signin";
	id: string;
	prompt: string;
	values: SigninValues;
};

/** After a restart, asks the extension to give the `windows` windows marked with `code` back to their sessions. */
export type AdoptWindowsMessage = {
	type: "adopt-windows";
	id: string;
	code: string;
	windows: number;
};

/** `agentProfile` is the name of the agent profile the browser runs in, when it was opened as one. */
export type BrowserIdentity = {
	id: string;
	name: string;
	agentProfile?: string;
};

/** The browser a command is for: one named with `--browser`, or else the session's window in the agent profile. */
export type BrowserChoice = string | ({ agentProfile: string } & WindowOwner);

/** Tells the extension that its claim was accepted, for it to remember. */
export type AgentProfileMessage = { type: "agent"; profile: string };

/** What a prompt is about. */
export type PromptAsk = {
	domain?: string;
	tab?: string;
	/** Whether allowing it needs no click in Firefox. */
	remote: boolean;
	/** The site and fields of a sign-in, whose details only the preview pane can send. */
	signin?: SigninAsk;
};

export type RelayedAsk = PromptAsk & {
	browser: BrowserIdentity;
	/** The whole script as Firefox was sent it, when the prompt asks to run one. */
	script?: string;
	/** The extension predates answers from outside Firefox. */
	outdated?: boolean;
};

export type GrantProgress = {
	state: "waiting" | "opened" | "unopened" | "answered";
	wants: string;
	ms?: number;
	/** Sent while waiting, except by older extensions. */
	ask?: PromptAsk;
};

export type BrowserLinkMessage =
	| {
			type: "hello";
			version: string;
			browser?: BrowserIdentity;
			activeAgoMs?: number;
			claim?: string;
	  }
	| { type: "active" }
	| { type: "raise"; id: string; windowId: number; opened?: boolean }
	/** Firefox is about to open a window, and waits for the `raised` reply. */
	| { type: "opening"; id: string }
	| { type: "window-closed" }
	| (GrantProgress & { type: "grant"; id: string })
	| (BrowserReply & { type: "response"; id: string });

export type BrowserRelayReply<O extends BrowserOp = BrowserOp> =
	BrowserReply<O> & {
		version: string;
		browser?: BrowserIdentity;
		browsers?: BrowserIdentity[];
		/** Something for the user to act on that did not stop the command. */
		notice?: string;
		/** On status, what a newer extension is waiting for or why it was not installed. Older web servers leave it out. */
		extensionUpdate?: string;
	};

export const BROWSER_PROBE_TYPE = "assist-browser-probe";

/** Tells the page's panel to take an answer given outside Firefox. */
export const BROWSER_RUN_ANSWER_TYPE = "assist-browser-run-answer";

export type RunAnswerMessage = {
	type: typeof BROWSER_RUN_ANSWER_TYPE;
	approval: string;
	decision: RunDecision;
};

/** `approval` names the panel that a script request opens. */
export type ProbeRequest = (
	| BrowserRequest
	| (SigninStepRequest & { doing?: string })
) & { approval?: string };

export const BROWSER_KEEPALIVE_TYPE = "assist-browser-keepalive";

export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;

export const RUN_APPROVAL_TIMEOUT_MS = 120_000;

export const RUN_ALLOWANCE_MS = 60 * 60 * 1000;

export const RUN_ALLOWANCES_KEY = "browserRunAllowances";

export const SITE_GRANT_TIMEOUT_MS = 120_000;

export const RAISE_PROMPT_PATH = "/api/browser/raise";

export const ANSWER_PROMPT_PATH = "/api/browser/answer";

/** Takes sign-in details from the preview pane, for the open request they are for. */
export const SUBMIT_SIGNIN_PATH = "/api/browser/signin";

/** Hands an open request on to another process of the same command. */
export const RESUME_REQUEST_PATH = "/api/browser/resume";

export const AGENT_CLAIM_PAGE = "/browser/agent";

export const START_AGENT_FIREFOX_PATH = "/api/browser/agent-firefox";

/** The agent profile's folder once popups are allowed in it, or why they could not be. */
export type AgentPopups = { profileDir?: string; popupWarning?: string };

/** `path`: the Firefox program that was started. */
export type StartedFirefox = { path: string } & AgentPopups;

export const CONNECTED_BROWSERS_PATH = "/api/browser/connected";

export const RELAY_STREAM_TYPE = "application/x-ndjson";

export type RelayLine =
	/** `held`: another process can take the request over by its id. */
	| { waitingTo: string; id: string; ask?: RelayedAsk; held?: boolean }
	| { answered: string }
	/** Another process of the same command now waits on the request. */
	| { handedOver: true }
	| { status: number; body: unknown };

export const BROWSER_LINK_PATH = "/ws/browser";

export const BROWSER_LINK_ALARM = "assist-browser-link";

export const BROWSER_LINK_ACTIVE_AT_KEY = "browserLinkActiveAt";

export const BROWSER_BADGE_TYPE = "assist-browser-badge";

export const BROWSER_AIM_TYPE = "assist-browser-aim";

export const BROWSER_MOUSE_TYPE = "assist-browser-mouse";

export const BROWSER_LOCATE_TYPE = "assist-browser-locate";

export const MAIN_FRAME_ID = 0;

export type BadgeAction = "show" | "act" | "conceal" | "reveal";
