import { z } from "zod";

const docsPageSchema = z.object({
	path: z.string().min(1),
	change: z.enum(["added", "changed", "deleted"]),
	content: z.string().min(1),
});

export const docsApprovalSchema = z.object({
	repo: z.string().min(1),
	pages: z.array(docsPageSchema).min(1),
});

export type DocsPage = z.infer<typeof docsPageSchema>;
export type DocsApproval = z.infer<typeof docsApprovalSchema>;
