import { mkdirSync, writeFileSync } from "node:fs";
import { slackWorkingFile } from "./slackWorkingFile";

export function writeSlackParts(channel: string, bodies: string[]): string[] {
	mkdirSync(slackWorkingFile(channel).dir, { recursive: true });
	return bodies.map((body, index) => {
		const { bodyPath } = slackWorkingFile(channel, index + 1);
		writeFileSync(bodyPath, `${body}\n`);
		return bodyPath;
	});
}
