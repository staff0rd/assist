import { z } from "zod";
import { harnessKinds } from "../../../shared/harnessKinds";

/** The settings chosen in a `new-session` preview for the session that approving it starts. */
export const newSessionSettingsSchema = z.object({
	yolo: z.boolean(),
	/** Absent for a prompt session, which proposes no backlog item. */
	autoStart: z.boolean().optional(),
	/** Set only when another node than the asking session's was picked, with that node's clone of the repo. */
	startOn: z
		.object({ node: z.string().min(1), cwd: z.string().min(1) })
		.optional(),
	/** The harness to start on; absent when the preview offered no choice. An unknown one is dropped, not the other settings. */
	harness: z.enum(harnessKinds).optional().catch(undefined),
});

export type NewSessionSettings = z.infer<typeof newSessionSettingsSchema>;
