import { z } from "zod";
import { askQuestionInputSchema } from "../commands/sessions/shared/askQuestionInputSchema";
import { newSessionDetailsSchema } from "../commands/sessions/shared/newSessionDetailsSchema";

const target = { session: z.string().min(1) };

const newSessionStepSchema = z.strictObject({
	...target,
	prompt: z.string().min(1),
	type: newSessionDetailsSchema.shape.type,
	repo: z.string().min(1),
	yolo: z.boolean().optional(),
	branch: newSessionDetailsSchema.shape.branch,
});

const slackReplyStepSchema = z.strictObject({
	...target,
	channel: z.string().startsWith("#"),
	thread: z.string().url(),
	body: z.string().min(1),
	alsoToChannel: z.boolean().optional(),
});

const browserPromptStepSchema = z.strictObject({
	...target,
	wants: z.string().min(1),
});

const answeredQuestionStepSchema = z.strictObject({
	...target,
	questions: askQuestionInputSchema.shape.questions,
	answers: z.array(z.string().min(1)).min(1),
});

export const handoffStepSchemas = [
	z.strictObject({ newSession: newSessionStepSchema }),
	z.strictObject({ slackReply: slackReplyStepSchema }),
	z.strictObject({ browserPrompt: browserPromptStepSchema }),
	z.strictObject({ answeredQuestion: answeredQuestionStepSchema }),
] as const;

export type CaptureAnsweredQuestion = z.infer<
	typeof answeredQuestionStepSchema
>;
