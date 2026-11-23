import { z } from "zod";
import type { HarnessKind } from "../../shared/harnesses";
import type { SpawnClaudeOptions } from "../../shared/spawnClaude";

export type BacklogRunOptions = SpawnClaudeOptions & {
	harness?: HarnessKind;
};

const backlogStatusSchema = z.enum(["todo", "in-progress", "done", "wontdo"]);
const backlogTypeSchema = z.enum(["story", "bug"]);

const planTaskSchema = z
	.object({
		task: z.string(),
	})
	.strip();

const planPhaseSchema = z.strictObject({
	name: z.string(),
	tasks: z.array(planTaskSchema),
	/** 1-based phases this one waits for; absent means the previous phase. */
	dependsOn: z.array(z.number()).optional(),
});

/* why: read-only on the item detail path (joined from the phase_usage table),
 * keyed to a plan phase by its 0-based phaseIdx; never authored or persisted
 * back through the item, so it is optional on the item schema below. */
const phaseUsageSchema = z.strictObject({
	phaseIdx: z.number(),
	tokensUp: z.number(),
	tokensDown: z.number(),
	activeMs: z.number(),
	peakContextPct: z.number(),
});

const phaseSessionSchema = z.strictObject({
	phaseIdx: z.number(),
	claudeSessionId: z.string(),
	hostname: z.string(),
	osUser: z.string(),
	createdAt: z.string().optional(),
});

const phaseUsageTotalSchema = z.strictObject({
	tokensUp: z.number(),
	tokensDown: z.number(),
	activeMs: z.number(),
	peakContextPct: z.number(),
});

const backlogCommentTypeSchema = z.enum([
	"comment",
	"summary",
	"why",
	"delivered",
	"result",
]);

const backlogCommentSchema = z.strictObject({
	id: z.number().optional(),
	text: z.string(),
	phase: z.number().optional(),
	timestamp: z.string(),
	type: backlogCommentTypeSchema,
});

export const gitRefKindSchema = z.enum([
	"branch",
	"commit",
	"commit-parent",
	"pr",
	"slack",
	"session",
	"docs-unlock",
	"schema-unlock",
	"design",
]);

const gitRefSchema = z.strictObject({
	kind: gitRefKindSchema,
	ref: z.string(),
	title: z.string().optional(),
	url: z.string().optional(),
	state: z.string().optional(),
	createdAt: z.string().optional(),
});

const backlogLinkTypeSchema = z.enum([
	"relates-to",
	"depends-on",
	"docs-refresh",
]);

const backlogLinkSchema = z.strictObject({
	type: backlogLinkTypeSchema,
	targetId: z.number(),
});

export const backlogItemSchema = z.strictObject({
	id: z.number(),
	type: backlogTypeSchema.default("story"),
	name: z.string(),
	description: z.string().optional(),
	acceptanceCriteria: z.array(z.string()),
	plan: z.array(planPhaseSchema).optional(),
	/** Raised by the Review phase only. */
	manualChecks: z.array(z.string()).optional(),
	currentPhase: z.number().optional(),
	/* why: read-only run state of the plan_phases rows (1-based), set while a run
	 * has phases in flight in parallel or finished out of order. */
	runningPhases: z.array(z.number()).optional(),
	donePhases: z.array(z.number()).optional(),
	starred: z.boolean().default(false),
	status: backlogStatusSchema,
	comments: z.array(backlogCommentSchema).optional(),
	links: z.array(backlogLinkSchema).optional(),
	phaseUsage: z.array(phaseUsageSchema).optional(),
	phaseSessions: z.array(phaseSessionSchema).optional(),
	usageTotal: phaseUsageTotalSchema.optional(),
	gitRefs: z.array(gitRefSchema).optional(),
	origin: z.string().optional(),
	jiraKey: z.string().optional(),
	githubIssue: z.string().optional(),
});

const backlogFileSchema = z.array(backlogItemSchema);

export type BacklogFile = z.infer<typeof backlogFileSchema>;
export type BacklogItem = z.infer<typeof backlogItemSchema>;
/**
 * The trimmed-down shape the web list renders. Only the item's own summary
 * columns — relations (comments, links, plan) are loaded on demand when a single
 * item is opened, never for the list. See {@link ../backlog/loadItemSummaries}.
 */
export type BacklogItemSummary = Pick<
	BacklogItem,
	| "id"
	| "type"
	| "name"
	| "status"
	| "origin"
	| "starred"
	| "jiraKey"
	| "githubIssue"
	| "usageTotal"
	| "currentPhase"
	| "runningPhases"
	| "donePhases"
> & { totalPhases?: number; firstInOrder?: boolean; lastInOrder?: boolean };
export type BacklogStatus = z.infer<typeof backlogStatusSchema>;
export type BacklogType = z.infer<typeof backlogTypeSchema>;
export type PlanPhase = z.infer<typeof planPhaseSchema>;
export type PhaseUsage = z.infer<typeof phaseUsageSchema>;
export type PhaseSession = z.infer<typeof phaseSessionSchema>;
export type PhaseUsageTotal = z.infer<typeof phaseUsageTotalSchema>;
export type BacklogComment = z.infer<typeof backlogCommentSchema>;
export type BacklogLinkType = z.infer<typeof backlogLinkTypeSchema>;
export type GitRef = z.infer<typeof gitRefSchema>;

export type Conversation = {
	sessionId: string;
	title?: string;
	cwd?: string;
	harness?: HarnessKind;
	createdAt?: string;
};

export type BacklogItemDetail = BacklogItem & {
	conversations?: Conversation[];
	docsRefreshFor?: Pick<BacklogItem, "id" | "name" | "status">[];
};
