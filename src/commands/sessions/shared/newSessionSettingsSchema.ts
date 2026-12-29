import { z } from "zod";

/** The settings chosen in a `new-session` preview for the session that approving it starts. */
export const newSessionSettingsSchema = z.object({
	yolo: z.boolean(),
	/** Absent for a prompt session, which proposes no backlog item. */
	autoStart: z.boolean().optional(),
	/** Set only when another node than the asking session's was picked, with that node's clone of the repo. */
	startOn: z
		.object({ node: z.string().min(1), cwd: z.string().min(1) })
		.optional(),
});

export type NewSessionSettings = z.infer<typeof newSessionSettingsSchema>;
