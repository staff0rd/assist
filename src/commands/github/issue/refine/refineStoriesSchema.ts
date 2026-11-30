import { z } from "zod";
import { refineFlagSchema } from "./refineFlagSchema";

const text = z.string().trim().min(1);
const repo = z
	.string()
	.regex(/^[\w.-]+\/[\w.-]+$/, "Give the repository as owner/repo");
const number = z.number().int().positive();

const refineNarrativeSchema = z.object({
	asA: text,
	iWant: text,
	soThat: text,
});

const refineStoryFlagSchema = refineFlagSchema.extend({ criterion: number });

const refineStorySchema = z
	.object({
		number,
		repo,
		title: text,
		narrative: refineNarrativeSchema.optional(),
		criteria: z.array(text).min(1, "Give at least 1 criterion"),
		flags: z.array(refineStoryFlagSchema).optional(),
	})
	.superRefine((story, ctx) => {
		story.flags?.forEach((flag, i) => {
			if (flag.criterion > story.criteria.length)
				ctx.addIssue({
					code: "custom",
					path: ["flags", i, "criterion"],
					message: `Criterion ${flag.criterion} is not one of the story's ${story.criteria.length} criteria`,
				});
		});
	});

export const refineStoryRequestSchema = z.object({
	story: refineStorySchema,
	openedBody: z.string(),
});

const epicSchema = z.object({ number, repo });

export const refineNewStoryRequestSchema = z.object({
	story: z.object({
		repo,
		title: text,
		narrative: refineNarrativeSchema.optional(),
		criteria: z.array(text).min(1, "Give at least 1 criterion"),
	}),
	epic: epicSchema.optional(),
	preview: z.boolean(),
});

export const refineCloseRequestSchema = z.object({
	repo,
	number,
	epic: epicSchema.optional(),
});

export const refineOrderRequestSchema = z.object({
	epic: epicSchema,
	stories: z.array(z.object({ number, repo })).min(1),
});

export const refineStoriesSchema = z.object({
	epic: epicSchema.optional(),
	stories: z.array(refineStorySchema).min(1, "Give at least 1 story"),
});

export type RefineNarrative = z.infer<typeof refineNarrativeSchema>;
export type RefineStory = z.infer<typeof refineStorySchema>;
export type RefineStories = z.infer<typeof refineStoriesSchema>;
export type RefineStoryRequest = z.infer<typeof refineStoryRequestSchema>;
export type RefineNewStoryRequest = z.infer<typeof refineNewStoryRequestSchema>;
export type RefineCloseRequest = z.infer<typeof refineCloseRequestSchema>;
export type RefineOrderRequest = z.infer<typeof refineOrderRequestSchema>;
