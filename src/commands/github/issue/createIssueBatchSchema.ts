import { z } from "zod";

const optionalText = z.string().trim().min(1).optional();

const reference = z
	.union([z.string().trim().min(1), z.number().int().positive()])
	.transform(String);

const referenceList = z
	.union([reference, z.array(reference)])
	.optional()
	.transform((value) =>
		Array.isArray(value) ? value : value === undefined ? [] : [value],
	);

const nameList = z
	.union([z.string(), z.array(z.string())])
	.optional()
	.transform((value) =>
		(Array.isArray(value) ? value : value ? [value] : [])
			.flatMap((entry) => entry.split(","))
			.map((entry) => entry.trim())
			.filter((entry) => entry.length > 0),
	);

const batchIssueSchema = z
	.object({
		title: z.string().trim().min(1),
		body: z.string().optional().default(""),
		repo: optionalText,
		type: optionalText,
		parent: reference.optional(),
		blockedBy: referenceList,
		project: reference.optional(),
		status: optionalText,
		labels: nameList,
		milestone: optionalText,
		assignees: nameList,
	})
	.strict();

export const createIssueBatchSchema = z
	.array(batchIssueSchema)
	.min(1, "Give at least one issue");

export type BatchIssue = z.infer<typeof batchIssueSchema>;
