import { z } from "zod";

const story = {
	repo: z.string().min(1),
	number: z.number().int().positive(),
};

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
]);

export const refineEventRequestSchema = z.object({
	sessionId: z.string().min(1),
	event: refineEventSchema,
});

export type RefineEvent = z.infer<typeof refineEventSchema>;
