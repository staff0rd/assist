import { z } from "zod";
import { captureSetupStepSchema } from "./captureSetupStepSchema";

export const docsNavGroups = [
	"Getting started",
	"Sessions",
	"Backlog",
	"Activity",
	"Git and GitHub",
	"Repo tooling",
	"Integrations",
	"CLI",
	"Contributing",
] as const;

const actionSchema = z.union([
	z.strictObject({ click: z.string().min(1) }),
	z.strictObject({ press: z.string().min(1) }),
	z.strictObject({ down: z.string().min(1) }),
	z.strictObject({ hover: z.string().min(1) }),
	z.strictObject({ type: z.string().min(1) }),
	z.strictObject({
		drag: z.strictObject({ from: z.string().min(1), to: z.string().min(1) }),
	}),
	z.strictObject({ script: z.string().regex(/^[a-z0-9-]+$/) }),
]);

const docsEditSchema = z.strictObject({
	find: z.string().min(1),
	replace: z.string(),
});

const screenshotSchema = z
	.strictObject({
		file: z.string().regex(/^[a-z0-9-]+\.png$/),
		alt: z.string().min(1),
		route: z.string().startsWith("/").optional(),
		url: z.string().startsWith("https://github.com/").optional(),
		docsPage: z
			.string()
			.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
			.optional(),
		docsEdits: z.array(docsEditSchema).min(1).optional(),
		extensionPage: z
			.string()
			.regex(/^[a-z0-9-]+\.html(?:\?[^#\s]*)?$/)
			.optional(),
		viewport: z
			.strictObject({
				width: z.number().int().positive(),
				height: z.number().int().positive(),
			})
			.optional(),
		theme: z.enum(["light", "dark"]).optional(),
		phone: z
			.union([
				z.literal(true),
				z.object({ nodes: z.array(z.string().regex(/^[a-z0-9-]+$/)) }).strict(),
			])
			.optional(),
		waitFor: z.string().min(1).optional(),
		crop: z
			.union([z.string().min(1), z.array(z.string().min(1)).min(2)])
			.optional(),
		cropPadding: z.number().int().positive().optional(),
		scene: z.string().min(1).optional(),
		setup: z.array(captureSetupStepSchema).optional(),
		actions: z.array(actionSchema).optional(),
		highlight: z.array(z.string().min(1)).optional(),
	})
	.refine(
		(shot) =>
			[shot.route, shot.url, shot.docsPage, shot.extensionPage].filter(
				(t) => t !== undefined,
			).length === 1,
		{
			message:
				"Give a screenshot exactly one of route, url, docsPage or extensionPage",
		},
	)
	.refine((shot) => !shot.docsEdits || shot.docsPage, {
		message: "docsEdits needs a docsPage",
	})
	.refine((shot) => !(shot.phone && (shot.url || shot.extensionPage)), {
		message: "A phone screenshot needs a route, not a url",
	});

export const docsScreenshotsSchema = z.array(screenshotSchema).optional();

const docsSidebarPageSchema = z.strictObject({
	id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
	title: z.string().min(1),
	group: z.enum(docsNavGroups),
	order: z.number().int(),
	covers: z.array(z.string().min(1)),
	screenshots: docsScreenshotsSchema,
});

const docsLandingPageSchema = z
	.strictObject({
		id: z.literal("index"),
		title: z.string().min(1),
		template: z.literal("splash"),
		hero: z.looseObject({}),
		screenshots: docsScreenshotsSchema,
	})
	.transform((page) => ({ ...page, covers: [] as string[] }));

export const docsPageSchema = z.union([
	docsSidebarPageSchema,
	docsLandingPageSchema,
]);

type DocsPageExtras = { source?: string; body?: string };
export type DocsSidebarPage = z.infer<typeof docsSidebarPageSchema> &
	DocsPageExtras;
export type DocsPage = z.infer<typeof docsPageSchema> & DocsPageExtras;
export type DocsScreenshot = NonNullable<DocsPage["screenshots"]>[number];
export type DocsEdit = z.infer<typeof docsEditSchema>;
export type DocsScreenshotAction = NonNullable<
	DocsScreenshot["actions"]
>[number];
