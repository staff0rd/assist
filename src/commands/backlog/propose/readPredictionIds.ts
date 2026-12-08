import { readFileSync } from "node:fs";
import { z } from "zod";

const registrySchema = z.array(z.looseObject({ id: z.string().min(1) }));

export function readPredictionIds(path: string): string[] {
	let raw: string;
	try {
		raw = readFileSync(path, "utf8");
	} catch (error) {
		throw new Error(
			`cannot read the prediction registry ${path}: ${(error as Error).message}`,
		);
	}
	let parsed: unknown;
	try {
		parsed = JSON.parse(raw);
	} catch (error) {
		throw new Error(
			`the prediction registry ${path} is not valid JSON: ${(error as Error).message}`,
		);
	}
	const result = registrySchema.safeParse(parsed);
	if (!result.success)
		throw new Error(
			`the prediction registry ${path} must be a JSON array of objects that each have a string "id"`,
		);
	return result.data.map((entry) => entry.id);
}
