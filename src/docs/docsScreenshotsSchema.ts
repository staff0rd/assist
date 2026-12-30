import { z } from "zod";
import { captureSetupStepSchema } from "./captureSetupStepSchema";
import { screenshotActionSchema } from "./screenshotActionSchema";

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
		scriptAllowances: z
			.record(z.string().min(1), z.number().positive())
			.optional(),
		gmailPage: z
			.string()
			.regex(/^[a-z0-9-]+$/)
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
		actions: z.array(screenshotActionSchema).optional(),
		highlight: z.array(z.string().min(1)).optional(),
	})
	.refine(
		(shot) =>
			[
				shot.route,
				shot.url,
				shot.docsPage,
				shot.extensionPage,
				shot.gmailPage,
			].filter((t) => t !== undefined).length === 1,
		{
			message:
				"Give a screenshot exactly one of route, url, docsPage, extensionPage or gmailPage",
		},
	)
	.refine((shot) => !shot.docsEdits || shot.docsPage, {
		message: "docsEdits needs a docsPage",
	})
	.refine((shot) => !shot.scriptAllowances || shot.extensionPage, {
		message: "scriptAllowances needs an extensionPage",
	})
	.refine((shot) => !(shot.phone && !shot.route), {
		message: "A phone screenshot needs a route, not a url",
	});

export const docsScreenshotsSchema = z.array(screenshotSchema).optional();
