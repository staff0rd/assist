import { mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const MAX_CHARS = 30_000;

/** Keeps a delivered message to the size an agent's own shell would have shown, with the rest in a file. */
export function cutLongOutput(
	output: string,
	dir = join(homedir(), ".assist", "browser"),
): string {
	if (output.length <= MAX_CHARS) return output;
	const path = join(dir, `output-${Date.now()}.txt`);
	mkdirSync(dir, { recursive: true });
	writeFileSync(path, output);
	return `${output.slice(0, MAX_CHARS)}\n… cut at ${MAX_CHARS} characters; the whole output is in ${path}`;
}
