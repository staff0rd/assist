import { z } from "zod";

export const pendingDeferredCommandSchema = z.object({
	argv: z.array(z.string()),
	stdin: z.string().optional(),
	cwd: z.string(),
	previewKey: z.string().optional(),
	env: z.record(z.string(), z.string()).optional(),
	approved: z.boolean().optional(),
	title: z.string().optional(),
	ref: z.string().optional(),
	/** The agent closed its preview itself, so its result is not delivered. */
	closedByAgent: z.boolean().optional(),
});

export type PendingDeferredCommand = z.infer<
	typeof pendingDeferredCommandSchema
>;
