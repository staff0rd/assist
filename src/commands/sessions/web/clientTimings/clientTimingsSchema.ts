import { z } from "zod";

const requestTimingSchema = z.object({
	kind: z.literal("request"),
	rid: z.string(),
	at: z.string(),
	method: z.string(),
	path: z.string(),
	status: z.number().optional(),
	headersMs: z.number().optional(),
	doneMs: z.number(),
	outcome: z.enum([
		"ok",
		"http-error",
		"body-error",
		"network-error",
		"timeout",
	]),
	error: z.string().optional(),
});

const screenTimingSchema = z.object({
	kind: z.literal("screen"),
	screen: z.string(),
	key: z.string().optional(),
	at: z.string(),
	doneMs: z.number(),
});

export const clientTimingsSchema = z.object({
	timings: z
		.array(
			z.discriminatedUnion("kind", [requestTimingSchema, screenTimingSchema]),
		)
		.max(100),
});
