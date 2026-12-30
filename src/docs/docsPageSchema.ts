import { z } from "zod";
import { docsScreenshotsSchema } from "./docsScreenshotsSchema";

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
export type DocsEdit = NonNullable<DocsScreenshot["docsEdits"]>[number];
export type DocsScreenshotAction = NonNullable<
	DocsScreenshot["actions"]
>[number];
