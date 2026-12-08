import { z } from "zod";
import { REVIEW_PHASE_NAME } from "../buildPhasePrompt";
import { refinePhaseDependsOn } from "../dependsOn/refinePhaseDependsOn";

const PHASE_DEFINITION = /^\W*phase\s+\d+\s*[:.)\-–—]/i;

export const manualChecksSchema = z.array(z.string().trim().min(1));

export const proposedPhaseSchema = z.strictObject({
	name: z
		.string()
		.trim()
		.min(1, "phase name is required")
		.refine(
			(name) => name.toLowerCase() !== REVIEW_PHASE_NAME.toLowerCase(),
			`"${REVIEW_PHASE_NAME}" is owned by the runner and appended to every plan automatically — remove this phase`,
		),
	tasks: z
		.array(z.string().trim().min(1))
		.min(1, "a phase needs at least one task"),
	manualChecks: z
		.never({
			error:
				"phases have no manual checks — move them to the top-level `manualChecks` list, raised during Review",
		})
		.optional(),
	dependsOn: z.array(z.number().int()).optional(),
});

export const proposedItemSchema = z.strictObject({
	name: z.string().trim().min(1, "name is required"),
	type: z.enum(["story", "bug"]),
	description: z.string().optional(),
	summary: z
		.string()
		.trim()
		.min(1)
		.refine(
			(summary) => !summary.includes("\n"),
			"summary is one line: the constraint and the predicted effect",
		)
		.optional(),
	prediction: z.string().trim().min(1).optional(),
	noPrediction: z
		.string()
		.trim()
		.min(1)
		.refine(
			(reason) => !reason.includes("\n"),
			"noPrediction is one line: why the story does not change behaviour",
		)
		.optional(),
	acceptanceCriteria: z
		.array(
			z
				.string()
				.trim()
				.min(1)
				.refine(
					(criterion) => !PHASE_DEFINITION.test(criterion),
					"reads as a phase definition — move it to `phases` as { name, tasks } and keep acceptance criteria to conditions that confirm the item is done",
				),
		)
		.default([]),
	phases: z
		.array(proposedPhaseSchema)
		.superRefine(refinePhaseDependsOn)
		.default([]),
	manualChecks: manualChecksSchema.default([]),
});

export type ProposedItem = z.infer<typeof proposedItemSchema>;
