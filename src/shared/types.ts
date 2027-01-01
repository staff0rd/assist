import { z } from "zod";
import { adviceFragmentNames } from "./adviceFragmentNames";
import { defaultCriticalPaths } from "./defaultCriticalPaths";
import { durationSchema } from "./durationSchema";
import { firefoxProfileName } from "./firefoxProfileName";
import { harnessKinds } from "./harnessKinds";
import { hotkeysSchema } from "./hotkeys/hotkeysSchema";
import { runConfigSchema, runLinkSchema } from "./runConfigSchema";
import { secretConfigValue } from "./secretConfigValue";
import { sessionLinkSchema } from "./sessionLinkSchema";

export const miroExtractSchema = z.strictObject({
	board: z.string().optional(),
	frame: z.string().optional(),
	topLeft: z.string(),
	bottomRight: z.string(),
	items: z.string(),
	ignore: z.string().optional(),
	out: z.string().optional(),
});

const DEFAULT_BACKUP_DIR = "~/.assist/backups";
const DEFAULT_BACKUP_STALE_AFTER = "32h";
const DEFAULT_CLONE_DIR = "~/git";
const harnessKindSchema = z.enum(harnessKinds);
const sessionTypeDefaultsSchema = z
	.strictObject({
		harness: harnessKindSchema.optional(),
		model: z.string().min(1).optional(),
	})
	.optional();
export const idleCompactionSchema = z.strictObject({
	enabled: z.boolean().default(true),
	idleMinutes: z.number().positive().default(50),
	minTokens: z.number().int().nonnegative().default(100_000),
});

export type IdleCompactionSettings = z.infer<typeof idleCompactionSchema>;

const assistConfigShape = {
	advice: z
		.strictObject({
			sections: z
				.partialRecord(z.enum(adviceFragmentNames), z.boolean())
				.default({}),
			extra: z.string().optional(),
			verify: z.string().optional(),
			rules: z
				.array(z.strictObject({ title: z.string(), text: z.string() }))
				.optional(),
		})
		.optional(),
	backup: z
		.strictObject({
			dir: z.string().default(DEFAULT_BACKUP_DIR),
			staleAfter: durationSchema.default(DEFAULT_BACKUP_STALE_AFTER),
		})
		.default({
			dir: DEFAULT_BACKUP_DIR,
			staleAfter: DEFAULT_BACKUP_STALE_AFTER,
		}),
	backlog: z
		.strictObject({
			parallelPhases: z.boolean().optional(),
			maxParallelPhases: z.number().int().positive().optional(),
			requirePrediction: z
				.strictObject({
					registry: z.string().min(1),
				})
				.optional(),
		})
		.optional(),
	clone: z
		.strictObject({
			baseDir: z.string().default(DEFAULT_CLONE_DIR),
		})
		.default({ baseDir: DEFAULT_CLONE_DIR }),
	commit: z
		.strictObject({
			conventional: z.boolean().default(false),
			pull: z.boolean().default(false),
			push: z.boolean().default(false),
			expectedBranch: z.string().optional(),
		})
		.default({ conventional: false, pull: false, push: false }),
	branch: z
		.strictObject({
			prefix: z.string().optional(),
			defaultBranch: z.string().optional(),
		})
		.optional(),
	browser: z
		.strictObject({
			firefoxPath: z.string().min(1).optional(),
			opPath: z.string().min(1).optional(),
			agentProfile: firefoxProfileName.default("assist-agent"),
			logins: z
				.record(
					z.string().min(1),
					z.strictObject({ item: z.string().min(1), use: z.string().min(1) }),
				)
				.optional(),
		})
		.default({ agentProfile: "assist-agent" }),
	devlog: z
		.strictObject({
			name: z.string().optional(),
			dir: z.string().optional(),
			ignore: z.array(z.string()).optional(),
			slack: z.string().optional(),
			url: z.string().optional(),
			skipWeeks: z
				.array(z.string().regex(/^\d{4}-W\d{2}$/, "Use YYYY-Www"))
				.optional(),
		})
		.optional(),
	docs: z
		.strictObject({
			refreshAfter: z.number().int().positive().optional(),
			requireApproval: z.array(z.string().min(1)).optional(),
		})
		.optional(),
	extension: z
		.strictObject({
			redirects: z.record(z.string(), z.string()).optional(),
		})
		.optional(),
	notify: z
		.strictObject({
			enabled: z.boolean().default(true),
		})
		.default({ enabled: true }),
	complexity: z
		.strictObject({
			ignore: z.array(z.string()).default(["**/*test.ts*"]),
		})
		.default({ ignore: ["**/*test.ts*"] }),
	hardcodedColors: z
		.strictObject({
			ignore: z.array(z.string()).default([]),
		})
		.optional(),
	blockCodeComments: z
		.strictObject({
			ignore: z.array(z.string()).default([]),
		})
		.optional(),
	verify: z
		.strictObject({
			roots: z.array(z.string()).default([]),
			audit: z
				.strictObject({
					level: z
						.enum(["low", "moderate", "high", "critical"])
						.default("high"),
					ignore: z.array(z.string()).default([]),
				})
				.optional(),
		})
		.optional(),
	restructure: z
		.strictObject({
			ignore: z.array(z.string()).default([]),
			pin: z.array(z.string()).default([]),
			maxDepth: z.number().int().positive().default(10),
			maxPathLength: z.number().int().positive().default(200),
		})
		.optional(),
	jira: z
		.strictObject({
			acField: z.string().default("customfield_11937"),
		})
		.optional(),
	roam: z
		.strictObject({
			token: secretConfigValue(z.string()).optional(),
		})
		.optional(),
	slack: z
		.strictObject({
			channel: z.string().optional(),
		})
		.optional(),
	prs: z
		.strictObject({
			slack: z.string().optional(),
			slackPrefix: z.boolean().default(false),
			required: z.boolean().default(true),
			promptJira: z.boolean().default(false),
			promptGithub: z.boolean().default(false),
			draft: z.boolean().default(false),
			reviewAfterRaise: z.boolean().default(true),
			readingWordsPerMinute: z.number().int().positive().optional(),
		})
		.optional(),
	review: z
		.strictObject({
			codexModel: z.string().optional(),
			synthesisHarness: z.enum(["claude", "codex"]).optional(),
			highLevel: z
				.strictObject({
					criticalPaths: z.array(z.string()).default(defaultCriticalPaths),
					uiPaths: z.array(z.string()).default([]),
					descriptionWordCap: z.number().int().positive().default(300),
					testPaths: z
						.array(z.string())
						.default(["**/*.{test,spec}.{ts,tsx,js,jsx}"]),
					collapsedPaths: z
						.array(z.string())
						.default(["**/*.test.*", "**/generated/**"]),
					requireLinkedIssue: z.boolean().default(true),
				})
				.optional(),
			instance: z
				.strictObject({
					composeFile: z.string().optional(),
					services: z
						.record(
							z.string(),
							z.strictObject({
								port: z.number().int().positive().optional(),
								hostPort: z.number().int().positive().optional(),
								repo: z.string().optional(),
							}),
						)
						.default({}),
					entry: z
						.strictObject({
							service: z.string().optional(),
							path: z.string().default("/"),
						})
						.default({ path: "/" }),
					logs: z
						.strictObject({
							services: z
								.record(
									z.string(),
									z.strictObject({
										errorPatterns: z.array(z.string()).optional(),
										ignore: z.array(z.string()).default([]),
									}),
								)
								.default({}),
							browser: z
								.strictObject({
									ignore: z.array(z.string()).default([]),
								})
								.default({ ignore: [] }),
						})
						.default({ services: {}, browser: { ignore: [] } }),
					auth: z
						.strictObject({
							strategy: z.enum(["login-script"]).optional(),
							loginScript: z
								.strictObject({
									script: z.string().optional(),
									username: z.string().optional(),
									password: secretConfigValue(z.string()).optional(),
								})
								.optional(),
						})
						.optional(),
				})
				.optional(),
		})
		.optional(),
	readTime: z
		.strictObject({
			wordsPerMinute: z.number().int().positive().default(200),
		})
		.optional(),
	releases: z
		.strictObject({
			streams: z
				.array(
					z.strictObject({
						name: z.string(),
						repo: z.string(),
						workflow: z.string(),
						nodes: z.array(
							z.strictObject({
								id: z.string(),
								environment: z.string().optional(),
								kind: z.enum(["build", "gate"]).optional(),
								label: z.string().optional(),
							}),
						),
						edges: z.array(z.tuple([z.string(), z.string()])).default([]),
					}),
				)
				.default([]),
		})
		.optional(),
	inbox: z
		.strictObject({
			intervalMinutes: z.number().int().positive().optional(),
		})
		.optional(),
	autopilot: z
		.strictObject({
			intervalMinutes: z.number().int().positive().optional(),
			prompt: z.string().optional(),
			node: z.string().optional(),
			context: z.array(z.string()).optional(),
			journal: z.string().optional(),
			contextBudget: z.number().int().positive().optional(),
			statusCommand: z.string().optional(),
			predictionsCommand: z.string().optional(),
			predictionsPollMinutes: z.number().int().positive().optional(),
		})
		.optional(),
	autoUpdate: z
		.strictObject({
			enabled: z.boolean().default(true),
			restart: z.boolean().default(false),
			idleMinutes: z.number().positive().default(2),
		})
		.optional(),
	worktree: z
		.strictObject({
			enabled: z.boolean().default(false),
			trunk: z.boolean().default(false),
			root: z.string().optional(),
			install: z
				.union([z.boolean(), z.string(), z.array(z.string())])
				.default(true),
			commitBeforeManualChecks: z.boolean().default(false),
			commitBeforePhaseEnd: z.boolean().optional(),
			copy: z
				.array(z.string())
				.default([
					".env",
					"settings.local.json",
					".claude/settings.local.json",
				]),
		})
		.optional(),
	run: z.array(z.union([runConfigSchema, runLinkSchema])).optional(),
	cliHook: z
		.strictObject({
			blockNpmRun: z.boolean().default(true),
		})
		.optional(),
	dotnet: z
		.strictObject({
			inspect: z
				.strictObject({
					suppress: z.array(z.string()).default([]),
				})
				.default({ suppress: [] }),
		})
		.optional(),
	litellm: z
		.strictObject({
			baseUrl: z.string().optional(),
			apiKey: secretConfigValue(z.string()).optional(),
		})
		.optional(),
	ravendb: z
		.strictObject({
			connections: z
				.array(
					z.strictObject({
						name: z.string(),
						url: z.string(),
						database: z.string(),
						apiKeyRef: z.string(),
					}),
				)
				.default([]),
			defaultConnection: z.string().optional(),
		})
		.optional(),
	seq: z
		.strictObject({
			connections: z
				.array(
					z.strictObject({
						name: z.string(),
						url: z.string(),
						apiToken: secretConfigValue(z.string()),
					}),
				)
				.default([]),
			defaultConnection: z.string().optional(),
		})
		.optional(),
	testflight: z
		.strictObject({
			keyId: z.string().optional(),
			issuerId: z.string().optional(),
			keyRef: z.string().optional(),
			bundleId: z.string().optional(),
			externalGroup: z.string().optional(),
			internalGroup: z.string().optional(),
		})
		.optional(),
	sql: z
		.strictObject({
			connections: z
				.array(
					z.strictObject({
						name: z.string(),
						server: z.string(),
						port: z.number(),
						user: z.string(),
						password: secretConfigValue(z.string()),
						database: z.string(),
					}),
				)
				.default([]),
			defaultConnection: z.string().optional(),
		})
		.optional(),
	screenshot: z
		.strictObject({
			outputDir: z.string().default("./screenshots"),
		})
		.default({ outputDir: "./screenshots" }),
	sessions: z
		.strictObject({
			nodeName: z.string().optional(),
			nodeVersion: z.string().optional(),
			node: z.string().optional(),
			links: z.array(sessionLinkSchema).optional(),
			linkVersionCheck: z.enum(["block", "warn", "off"]).default("block"),
			tailscaleServe: z.boolean().default(true),
			includeCommittedChanges: z.boolean().default(true),
			maxLive: z.number().default(24),
			cpuHistoryMinutes: z.number().positive().default(5),
			newSessionMode: z
				.enum(["draft", "bug", "prompt", "design"])
				.default("draft"),
			hotkeys: hotkeysSchema.optional(),
			askQuestion: z.boolean().default(true),
			askQuestionAutoSubmit: z.boolean().default(false),
			cardMode: z.boolean().default(false),
			textSizeOffset: z.number().int().min(-4).max(8).default(0),
			cleanLeftovers: z.boolean().default(true),
			yolo: z.boolean().default(false),
			idleCompaction: idleCompactionSchema.default({
				enabled: true,
				idleMinutes: 50,
				minTokens: 100_000,
			}),
		})
		.optional(),
	database: z
		.strictObject({
			url: secretConfigValue(z.string()).optional(),
		})
		.default({}),
	mermaid: z
		.strictObject({
			krokiUrl: z.string().default("https://kroki.io"),
		})
		.default({ krokiUrl: "https://kroki.io" }),
	miro: z
		.strictObject({
			extracts: z.record(z.string(), miroExtractSchema).optional(),
		})
		.optional(),
	news: z
		.strictObject({
			showInNav: z.boolean().default(false),
			feeds: z.array(z.string()).optional(),
		})
		.optional(),
	next: z
		.strictObject({
			peers: z.array(z.string()).optional(),
			repos: z.array(z.string()).optional(),
			projects: z
				.array(
					z
						.string()
						.regex(
							/^[^/\s]+\/\d+$/,
							"Use <owner>/<project number>, e.g. my-org/3",
						),
				)
				.optional(),
			pickStatuses: z.array(z.string()).optional(),
			excludeLabels: z.array(z.string()).optional(),
			excludeTypes: z.array(z.string()).optional(),
			repoRules: z
				.record(
					z.string(),
					z.strictObject({
						hideReviewAfterApprovals: z.number().int().positive().optional(),
					}),
				)
				.optional(),
		})
		.optional(),
	deny: z
		.array(
			z.strictObject({
				pattern: z.string(),
				message: z.string(),
			}),
		)
		.optional(),
	forbiddenStrings: z
		.array(
			z.strictObject({
				file: z.string(),
				paths: z.array(z.string()),
				disallowed: z.string(),
			}),
		)
		.optional(),
	sync: z
		.strictObject({
			autoConfirm: z.boolean().default(false),
			preferences: z.boolean().default(false),
		})
		.default({ autoConfirm: false, preferences: false }),
	harness: z
		.strictObject({
			engine: harnessKindSchema.default("claude"),
			exposeCodexActions: z.boolean().optional(),
			exposePiActions: z.boolean().optional(),
			codexModel: z.string().optional(),
			claudeSdkChrome: z.boolean().optional(),
			defaults: z
				.strictObject({
					draft: sessionTypeDefaultsSchema,
					bug: sessionTypeDefaultsSchema,
					prompt: sessionTypeDefaultsSchema,
					design: sessionTypeDefaultsSchema,
					run: sessionTypeDefaultsSchema,
				})
				.optional(),
		})
		.default({ engine: "claude" }),
};

export const repoConfigSchema = z.strictObject(assistConfigShape).partial();

export const assistConfigSchema = z.strictObject({
	...assistConfigShape,
	repos: z.record(z.string(), repoConfigSchema).optional(),
	sharedRules: z
		.array(
			z.strictObject({
				title: z.string(),
				text: z.string(),
				repos: z.array(z.string()),
			}),
		)
		.optional(),
});

export type AssistConfig = z.infer<typeof assistConfigSchema>;
export type SharedRule = NonNullable<AssistConfig["sharedRules"]>[number];
export type ForbiddenStringsRule = NonNullable<
	AssistConfig["forbiddenStrings"]
>[number];
export type ReleaseStream = NonNullable<
	AssistConfig["releases"]
>["streams"][number];
export type ReleaseNode = ReleaseStream["nodes"][number];
export type RunConfig = z.infer<typeof runConfigSchema>;
export type RunLink = z.infer<typeof runLinkSchema>;
export type RunEntry = RunConfig | RunLink;
export type MiroExtractConfig = z.infer<typeof miroExtractSchema>;
