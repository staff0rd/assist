import { exec } from "node:child_process";
import type { Prediction } from "./AutopilotRecord";
import { parsePredictions } from "./parsePredictions";

const TIMEOUT_MS = 60_000;

export type PredictionsResult =
	| { ok: true; predictions: Prediction[] }
	| { ok: false; reason: string };

export function runPredictionsCommand(
	command: string,
	cwd: string,
): Promise<PredictionsResult> {
	return new Promise((resolve) => {
		exec(
			command,
			{ cwd, timeout: TIMEOUT_MS, windowsHide: true },
			(error, stdout, stderr) => {
				if (error) {
					const detail = stderr.trim() || error.message;
					resolve({
						ok: false,
						reason: `exited ${error.code ?? "abnormally"}: ${detail}`,
					});
					return;
				}
				resolve(parsePredictions(stdout));
			},
		);
	});
}
