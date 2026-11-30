import { z } from "zod";

const storyRef = z.object({
	repo: z.string().min(1),
	number: z.number().int().nonnegative(),
	title: z.string().optional(),
});

const story = storyRef.shape;

const refineEventSchema = z.discriminatedUnion("kind", [
	z.object({
		kind: z.literal("verdict"),
		...story,
		criterion: z.number().int().positive(),
		text: z.string(),
		verdict: z.enum(["ok", "work"]).nullable(),
		note: z.string().optional(),
	}),
	z.object({
		kind: z.literal("fix"),
		...story,
		criterion: z.number().int().positive(),
		text: z.string(),
		label: z.string(),
		criteria: z.array(z.string()),
		undone: z.boolean(),
	}),
	z.object({
		kind: z.literal("edit"),
		...story,
		changes: z.array(z.string()).min(1),
	}),
	z.object({
		kind: z.literal("move"),
		...story,
		criterion: z.number().int().positive(),
		text: z.string(),
		to: storyRef,
	}),
	z.object({
		kind: z.literal("story"),
		...story,
		action: z.enum([
			"added",
			"dropped",
			"to-close",
			"kept",
			"closed",
			"created",
		]),
	}),
	z.object({
		kind: z.literal("order"),
		stories: z.array(storyRef).min(1),
		saved: z.boolean(),
	}),
]);

export const refineEventRequestSchema = z.object({
	sessionId: z.string().min(1),
	event: refineEventSchema,
});

export type RefineEvent = z.infer<typeof refineEventSchema>;
export type RefineEventStory = z.infer<typeof storyRef>;
