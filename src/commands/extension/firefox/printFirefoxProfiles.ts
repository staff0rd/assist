import chalk from "chalk";
import type { FirefoxProfile } from "./listFirefoxProfiles";

export function printFirefoxProfiles(
	profiles: FirefoxProfile[],
	installNames: Record<string, string>,
): void {
	if (profiles.length === 0) {
		console.log("no existing Firefox profiles found");
		return;
	}
	console.log("existing Firefox profiles:");
	for (const profile of profiles) {
		const installs = profile.defaultFor.map(
			(hash) => installNames[hash] ?? `install ${hash}`,
		);
		const suffix = installs.length
			? chalk.dim(` (default for ${installs.join(", ")})`)
			: "";
		console.log(`  ${profile.name}${suffix}`);
	}
	console.log(
		chalk.dim(
			"re-run with --profile <name> to make Firefox Developer Edition open that profile",
		),
	);
}
