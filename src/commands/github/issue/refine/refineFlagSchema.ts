import { z } from "zod";

const text = z.string().trim().min(1);

const refineFixSchema = z.object({
	label: text,
	criteria: z.array(text),
});

export const refineFlagSchema = z.object({
	reason: text,
	fixes: z.array(refineFixSchema).min(1, "Give at least 1 suggested fix"),
});

export type RefineFix = z.infer<typeof refineFixSchema>;
export type RefineFlag = z.infer<typeof refineFlagSchema>;
