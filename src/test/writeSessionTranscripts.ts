import * as fs from "node:fs";
import * as path from "node:path";

type Response = { id: string; input: number; output: number };

const toJsonl = (responses: Response[]) =>
	responses
		.map(({ id, input, output }) =>
			JSON.stringify({
				type: "assistant",
				timestamp: new Date().toISOString(),
				message: {
					id,
					usage: {
						input_tokens: input,
						output_tokens: output,
						cache_creation_input_tokens: 100,
						cache_read_input_tokens: 1000,
					},
				},
			}),
		)
		.join("\n");

const makeUnreadable = (file: string) => fs.mkdirSync(file);

export function writeSessionTranscripts(
	dir: string,
	main: Response[],
	subagents: Record<string, Response[] | "unreadable"> = {},
): string {
	const transcriptPath = path.join(dir, "c1.jsonl");
	fs.writeFileSync(transcriptPath, toJsonl(main));
	for (const [name, responses] of Object.entries(subagents)) {
		const file = path.join(dir, "c1", "subagents", name);
		fs.mkdirSync(path.dirname(file), { recursive: true });
		if (responses === "unreadable") makeUnreadable(file);
		else fs.writeFileSync(file, toJsonl(responses));
	}
	return transcriptPath;
}
