import { z } from "zod";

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

export const refineStorySchema = z.object({
	number,
	repo,
	title: text,
	narrative: refineNarrativeSchema,
	criteria: z.array(text).min(1, "Give at least 1 criterion"),
});

export const refineStoriesSchema = z.object({
	epic: z.object({ number, repo }).optional(),
	stories: z.array(refineStorySchema).min(1, "Give at least 1 story"),
});

export type RefineNarrative = z.infer<typeof refineNarrativeSchema>;
export type RefineStory = z.infer<typeof refineStorySchema>;
export type RefineStories = z.infer<typeof refineStoriesSchema>;
