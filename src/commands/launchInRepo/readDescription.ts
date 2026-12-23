import { readStdinBuffer } from "../backlog/import/readStdinBuffer";

export async function readDescription(
	value: string | undefined,
	noun: "description" | "prompt",
): Promise<string> {
	const text =
		value === "-" ? (await readStdinBuffer()).toString("utf8") : value;
	if (text?.trim()) return text;
	throw new Error(
		value === "-"
			? `No ${noun} was provided on stdin`
			: `--repo needs a ${noun}: pass it as an argument, or - to read it from stdin`,
	);
}
