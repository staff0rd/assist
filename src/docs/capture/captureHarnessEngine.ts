import { readFileSync } from "node:fs";
import { parse } from "yaml";
import { assistConfigSchema } from "../../shared/types";
import { docsPaths } from "../docsPaths";

export function captureHarnessEngine() {
	const raw = parse(readFileSync(docsPaths.captureConfig, "utf8"));
	return assistConfigSchema.shape.harness.parse(raw?.harness).engine;
}
