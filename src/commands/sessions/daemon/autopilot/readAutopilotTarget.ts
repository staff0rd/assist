import type { HarnessKind } from "../../../../shared/harnesses";
import { linkedWorktree } from "../../../../shared/linkedWorktree";
import { loadConfigFrom } from "../../../../shared/loadConfigFrom";
import type { AssistConfig } from "../../../../shared/types";

export type AutopilotTarget = {
	cwd: string;
	prompt: string;
	intervalMinutes: number;
	node?: string;
	harness?: HarnessKind;
	model?: string;
	scheduledHere: boolean;
	predictions?: { command: string; pollMinutes: number };
};

const DEFAULT_PREDICTIONS_POLL_MINUTES = 5;

// why: the daemon's own cwd is not the repo, so read the repo's prompt-session harness here
function launchHarness(harness: AssistConfig["harness"]) {
	const defaults = harness.defaults?.prompt;
	return {
		harness: defaults?.harness ?? harness.engine,
		model: defaults?.model,
	};
}

export function readAutopilotTarget(
	dir: string,
	localNode: string,
): AutopilotTarget | undefined {
	// why: a worktree shares its clone's repo config, so it must resolve to the clone's one schedule
	const cwd = linkedWorktree(dir)?.clone ?? dir;
	const config = loadConfigFrom(cwd);
	const autopilot = config.autopilot;
	const prompt = autopilot?.prompt?.trim();
	if (!prompt || !autopilot?.intervalMinutes) return undefined;
	const node = autopilot.node?.trim() || undefined;
	return {
		cwd,
		prompt,
		intervalMinutes: autopilot.intervalMinutes,
		node,
		...launchHarness(config.harness),
		scheduledHere: node === localNode,
		...predictionsOf(autopilot),
	};
}

function predictionsOf(autopilot: NonNullable<AssistConfig["autopilot"]>) {
	const command = autopilot.predictionsCommand?.trim();
	if (!command) return {};
	return {
		predictions: {
			command,
			pollMinutes:
				autopilot.predictionsPollMinutes ?? DEFAULT_PREDICTIONS_POLL_MINUTES,
		},
	};
}
