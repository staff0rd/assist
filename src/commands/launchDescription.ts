import type { HarnessFeature } from "../shared/harnessAdapters/types";
import { launchMode } from "./backlog/launchMode";
import { resolveHarness } from "./backlog/resolveHarness";
import { resolveModel } from "./backlog/resolveModel";
import { launchInRepo } from "./launchInRepo";

export type LaunchDescriptionOptions = {
	once?: boolean;
	repo?: string;
	confirmed?: boolean;
	resumeSession?: string;
	harness?: string;
	model?: string | false;
};

export async function launchDescription(
	name: "draft" | "bug",
	slashCommand: string,
	feature: HarnessFeature,
	description: string | undefined,
	opts: LaunchDescriptionOptions,
): Promise<void> {
	const { repo, model } = opts;
	if (repo !== undefined) {
		return launchInRepo(name, {
			repo,
			description,
			harness: opts.harness,
			model,
			confirmed: opts.confirmed,
		});
	}
	const harness = resolveHarness(opts.harness, name);
	return launchMode(slashCommand, {
		once: opts.once,
		description,
		resumeSessionId: opts.resumeSession,
		harness,
		model: resolveModel(model, name, harness),
		feature,
	});
}
