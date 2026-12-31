import * as fs from "node:fs";
import * as path from "node:path";
import type { ResponseUsage } from "../../../shared/db/recordPhaseTranscriptUsage";
import { readTranscriptUsage } from "../shared/transcriptUsage";
import { daemonLog } from "./daemonLog";

export async function readSessionResponses(
	transcriptPath: string,
): Promise<ResponseUsage[]> {
	const [main, subagentPaths] = await Promise.all([
		readTranscriptUsage(transcriptPath),
		listSubagentTranscripts(transcriptPath),
	]);
	const subagents = await Promise.all(subagentPaths.map(readSubagentUsage));
	return [...main, ...subagents.flat()];
}

async function listSubagentTranscripts(
	transcriptPath: string,
): Promise<string[]> {
	const dir = path.join(transcriptPath.replace(/\.jsonl$/, ""), "subagents");
	try {
		const names = await fs.promises.readdir(dir);
		return names
			.filter((name) => /^agent-.*\.jsonl$/.test(name))
			.sort()
			.map((name) => path.join(dir, name));
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code !== "ENOENT")
			daemonLog(`sub-agent folder read failed: ${dir}: ${String(error)}`);
		return [];
	}
}

async function readSubagentUsage(file: string): Promise<ResponseUsage[]> {
	try {
		return await readTranscriptUsage(file);
	} catch (error) {
		daemonLog(`sub-agent usage read failed: ${file}: ${String(error)}`);
		return [];
	}
}
