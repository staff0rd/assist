import { z } from "zod";
import { harnessKinds } from "../../../shared/harnessKinds";
import { newSessionSettingsSchema } from "./newSessionSettingsSchema";

/** What a `new-session` preview says about the session that approving it starts. */
export const newSessionDetailsSchema = z.object({
	type: z.enum(["draft", "bug", "prompt"]),
	/** The target repo's folder name. */
	repo: z.string(),
	/** The target repo's origin, which finds its clones on other nodes. */
	origin: z.string().optional(),
	/** The one node the target repo's `sessions.node` config lets its sessions run on. */
	pin: z.string().optional(),
	/** Whether the target repo's config has `sessions.yolo` on, which is where the Yolo switch opens; the daemon clears it when the user switched yolo off in the autopilot session handing off. */
	yolo: z.boolean().optional(),
	/** The harness the session starts on unless another is picked; absent from a CLI that would ignore the pick. */
	harness: z.enum(harnessKinds).optional().catch(undefined),
	/** Set by the daemon: the settings last chosen for this type and repo, which the switches open with instead. */
	settings: newSessionSettingsSchema.optional(),
	/** Set only when the session was asked to start on a named branch. */
	branch: z
		.object({
			name: z.string(),
			/** held: an existing worktree has it checked out; default: a new branch is made off `ref`. */
			start: z.enum(["held", "new", "default"]),
			ref: z.string().optional(),
			node: z.string().optional(),
		})
		.optional(),
});

export type NewSessionDetails = z.infer<typeof newSessionDetailsSchema>;
export type NewSessionBranch = NonNullable<NewSessionDetails["branch"]>;
