import { z } from "zod";
import { proposedItemSchema } from "../commands/backlog/propose/proposedItemSchema";
import { askCheckInputSchema } from "../commands/sessions/shared/askCheckInputSchema";
import { askQuestionInputSchema } from "../commands/sessions/shared/askQuestionInputSchema";
import { handoffStepSchemas } from "./handoffStepSchemas";
import { issuePreviewSchema, refinePreviewSchema } from "./issuePreviewSchema";

export const captureRepos = ["sandbox", "api", "website"] as const;

const scriptedConversation = {
	repo: z.enum(captureRepos),
	prompt: z.string().min(1),
	title: z.string().min(1).optional(),
	reply: z.array(z.string()).optional(),
};

const sessionStepSchema = z.strictObject({
	...scriptedConversation,
	command: z.enum(["draft", "bug"]).optional(),
	status: z.enum(["running", "waiting", "done"]).optional(),
	node: z.string().min(1).optional(),
	edits: z.record(z.string().min(1), z.string()).optional(),
	worktree: z.boolean().optional(),
	harness: z.enum(["claude", "claude-sdk"]).optional(),
	suggestion: z.string().min(1).optional(),
	hold: z.boolean().optional(),
	compaction: z
		.strictObject({
			after: z.number().int().positive(),
			summary: z.string().min(1),
		})
		.optional(),
	contextUsage: z.record(z.string(), z.unknown()).optional(),
	rateLimits: z
		.strictObject({
			five_hour: z
				.strictObject({
					usedPercentage: z.number().min(0).max(100),
					resetsInMinutes: z.number().int().positive(),
				})
				.optional(),
			seven_day: z
				.strictObject({
					usedPercentage: z.number().min(0).max(100),
					resetsInMinutes: z.number().int().positive(),
				})
				.optional(),
		})
		.optional(),
});

const transcriptStepSchema = z.strictObject({
	...scriptedConversation,
	ageMinutes: z.number().int().nonnegative().optional(),
});

const openPrStepSchema = z.strictObject({
	repo: z.enum(captureRepos),
	number: z.number().int().positive(),
	title: z.string().min(1),
	author: z.string().min(1).optional(),
});

const previewTarget = { session: z.string().min(1) };

const markdownPreviewSchema = z.strictObject({
	...previewTarget,
	kind: z.enum(["ask", "show"]),
	title: z.string().min(1),
	body: z.string().min(1),
});

const designPreviewSchema = z.strictObject({
	...previewTarget,
	url: z.string().url(),
	title: z.string().min(1),
	body: z.string().min(1),
});

const questionPreviewSchema = z.strictObject({
	...previewTarget,
	title: z.string().min(1),
	questions: askQuestionInputSchema.shape.questions,
});

const checkPreviewSchema = z.strictObject({
	...previewTarget,
	...askCheckInputSchema.shape,
});

const prPreviewSchema = z.strictObject({
	...previewTarget,
	title: z.string().min(1),
	what: z.string().min(1),
	why: z.string().min(1),
	how: z.string().min(1).optional(),
	resolves: z.array(z.string().min(1)).optional(),
	prNumber: z.number().int().positive().optional(),
	draft: z.boolean().optional(),
});

const prCommentPreviewSchema = z.strictObject({
	...previewTarget,
	title: z.string().min(1),
	body: z.string().min(1),
	prNumber: z.number().int().positive().optional(),
	titleLink: z
		.strictObject({ reference: z.string().min(1), url: z.string().url() })
		.optional(),
});

const proposalPreviewSchema = z.strictObject({
	...previewTarget,
	item: proposedItemSchema,
});

const highLevelFileSchema = z.strictObject({
	path: z.string().min(1),
	status: z.enum(["added", "removed", "modified"]),
	content: z.string().optional(),
	baseContent: z.string().optional(),
	patch: z.string().optional(),
});

const highLevelReviewSchema = z.strictObject({
	...previewTarget,
	prNumber: z.number().int().positive(),
	title: z.string().min(1),
	headRef: z.string().min(1),
	body: z.string(),
	linkedIssues: z.array(z.string()).optional(),
	criticalPaths: z.array(z.string().min(1)).optional(),
	uiPaths: z.array(z.string().min(1)).optional(),
	files: z.array(highLevelFileSchema).min(1),
	slices: z
		.array(
			z.strictObject({
				title: z.string().min(1),
				summary: z.string(),
				hunks: z.array(z.string().min(1)).min(1),
			}),
		)
		.optional(),
	manualTesting: z
		.strictObject({
			setup: z.array(z.string()),
			steps: z.array(
				z.strictObject({ action: z.string(), expect: z.string() }),
			),
		})
		.optional(),
	tests: z.record(z.string(), z.array(z.unknown())).optional(),
});

const backlogItemStepSchema = z.strictObject({
	repo: z.enum(captureRepos).optional(),
	item: proposedItemSchema,
	status: z.enum(["todo", "in-progress", "done", "wontdo"]).optional(),
	phaseSummaries: z.array(z.string().min(1)).optional(),
	comments: z.array(z.string().min(1)).optional(),
	activity: z
		.array(
			z.strictObject({
				kind: z.enum(["branch", "commit", "pr", "slack"]),
				ref: z.string().min(1),
				title: z.string().min(1).optional(),
				url: z.string().min(1).optional(),
				state: z.string().min(1).optional(),
			}),
		)
		.optional(),
	starred: z.boolean().optional(),
});

const ghResponseSchema = z.strictObject({
	match: z.array(z.string().min(1)).min(1),
	json: z.unknown(),
});

const newsFeedSchema = z.strictObject({
	name: z.string().regex(/^[a-z0-9-]+$/),
	title: z.string().min(1),
	items: z
		.array(
			z.strictObject({
				title: z.string().min(1),
				hoursAgo: z.number().nonnegative(),
				excerpt: z.string().min(1).optional(),
			}),
		)
		.min(1),
});

const connectMobileSchema = z.strictObject({
	url: z.string().url(),
	name: z.string().min(1),
});

const apiStubSchema = z.strictObject({
	path: z.string().startsWith("/api/"),
	json: z.unknown(),
});

const testflightSchema = z.strictObject({
	bundleId: z.string().min(1),
	externalGroup: z.string().min(1),
	internalGroup: z.string().min(1).optional(),
	team: z
		.array(
			z.strictObject({
				email: z.string().email(),
				pending: z.boolean().optional(),
			}),
		)
		.optional(),
	testers: z.array(
		z.strictObject({
			email: z.string().email(),
			group: z.enum(["internal", "external"]),
			state: z.enum([
				"NOT_INVITED",
				"INVITED",
				"ACCEPTED",
				"INSTALLED",
				"REVOKED",
			]),
		}),
	),
});

export const captureSetupStepSchema = z.union([
	z.strictObject({ assist: z.array(z.string().min(1)).min(1) }),
	z.strictObject({ run: z.string().min(1) }),
	z.strictObject({ sandboxOrigin: z.string().url() }),
	z.strictObject({ peer: z.string().min(1) }),
	z.strictObject({ session: sessionStepSchema }),
	z.strictObject({ transcript: transcriptStepSchema }),
	z.strictObject({ openPr: openPrStepSchema }),
	z.strictObject({ preview: markdownPreviewSchema }),
	z.strictObject({ design: designPreviewSchema }),
	z.strictObject({ question: questionPreviewSchema }),
	z.strictObject({ check: checkPreviewSchema }),
	z.strictObject({ pr: prPreviewSchema }),
	z.strictObject({ prComment: prCommentPreviewSchema }),
	z.strictObject({ proposal: proposalPreviewSchema }),
	z.strictObject({ issue: issuePreviewSchema }),
	z.strictObject({ refine: refinePreviewSchema }),
	z.strictObject({ highLevelReview: highLevelReviewSchema }),
	z.strictObject({ backlogItem: backlogItemStepSchema }),
	z.strictObject({ assistSession: z.array(z.string().min(1)).min(1) }),
	z.strictObject({ gh: ghResponseSchema }),
	z.strictObject({ sql: z.string().min(1) }),
	z.strictObject({ newsFeed: newsFeedSchema }),
	z.strictObject({ connectMobile: connectMobileSchema }),
	z.strictObject({ apiStub: apiStubSchema }),
	z.strictObject({ testflight: testflightSchema }),
	...handoffStepSchemas,
]);

export type CaptureSetupStep = z.infer<typeof captureSetupStepSchema>;
export type CaptureSessionStep = z.infer<typeof sessionStepSchema>;
export type CaptureOpenPrStep = z.infer<typeof openPrStepSchema>;
export type CaptureTranscriptStep = z.infer<typeof transcriptStepSchema>;
export type CaptureHighLevelReviewStep = z.infer<typeof highLevelReviewSchema>;
export type CaptureHighLevelFile = z.infer<typeof highLevelFileSchema>;
export type CaptureBacklogItemStep = z.infer<typeof backlogItemStepSchema>;
export type CaptureGhResponse = z.infer<typeof ghResponseSchema>;
export type CaptureNewsFeed = z.infer<typeof newsFeedSchema>;
export type CaptureTestflight = z.infer<typeof testflightSchema>;
