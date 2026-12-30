import { z } from "zod";
import { refineFlagSchema } from "../commands/github/issue/refine/refineFlagSchema";

const previewTarget = { session: z.string().min(1) };
const repo = z.string().regex(/^[\w.-]+\/[\w.-]+$/);
const number = z.number().int().positive();

export const issuePreviewSchema = z.strictObject({
	...previewTarget,
	title: z.string().min(1),
	body: z.string(),
	previousBody: z.string().optional(),
	metadata: z
		.array(
			z.strictObject({
				label: z.string().min(1),
				value: z.string().min(1),
				url: z.string().url().optional(),
				icon: z.literal("blocked").optional(),
				struck: z.boolean().optional(),
			}),
		)
		.optional(),
});

const refineCaptureStorySchema = z.strictObject({
	number,
	repo,
	title: z.string().min(1),
	narrative: z
		.strictObject({
			asA: z.string().min(1),
			iWant: z.string().min(1),
			soThat: z.string().min(1),
		})
		.optional(),
	criteria: z.array(z.string().min(1)).min(1),
	flags: z.array(refineFlagSchema.extend({ criterion: number })).optional(),
	openedBody: z.string(),
	matchesGitHub: z.boolean().optional(),
});

export const refinePreviewSchema = z.strictObject({
	...previewTarget,
	epic: z.strictObject({ repo, number }).optional(),
	stories: z.array(refineCaptureStorySchema).min(1),
});
