import { z } from "zod";

/** The settings chosen in a `new-session` preview for the session that approving it starts. */
export const newSessionSettingsSchema = z.object({
	yolo: z.boolean(),
	/** Absent for a prompt session, which proposes no backlog item. */
	autoStart: z.boolean().optional(),
});

export type NewSessionSettings = z.infer<typeof newSessionSettingsSchema>;
