import { z } from "zod";

export const screenshotActionSchema = z.union([
	z.strictObject({ click: z.string().min(1) }),
	z.strictObject({ press: z.string().min(1) }),
	z.strictObject({ down: z.string().min(1) }),
	z.strictObject({ hover: z.string().min(1) }),
	z.strictObject({ type: z.string().min(1) }),
	z.strictObject({
		drag: z.strictObject({ from: z.string().min(1), to: z.string().min(1) }),
	}),
	z.strictObject({ script: z.string().regex(/^[a-z0-9-]+$/) }),
	z.strictObject({
		wheel: z.strictObject({ on: z.string().min(1), deltaY: z.number() }),
	}),
	z.strictObject({
		pin: z.strictObject({
			session: z.string().min(1),
			area: z.enum(["schema", "docs"]),
			pin: z.string().regex(/^\d+$/),
			label: z.string().min(1).optional(),
			phase: z.number().int().positive().optional(),
		}),
	}),
]);
