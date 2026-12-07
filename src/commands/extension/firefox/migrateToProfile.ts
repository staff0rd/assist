import chalk from "chalk";
import type { PolicyTarget } from "./developerEditionPolicyTarget";
import { firefoxInstallHash } from "./firefoxInstallHash";
import { migrateFirefoxProfile } from "./migrateFirefoxProfile";

export function migrateToProfile(
	dataDir: string,
	target: PolicyTarget,
	path: string,
	name: string,
) {
	const { changed, backups } = migrateFirefoxProfile(
		dataDir,
		firefoxInstallHash(target.installDir),
		path,
	);
	if (!changed) {
		console.log(`Firefox Developer Edition already opens the ${name} profile`);
		return;
	}
	for (const backup of backups) console.log(chalk.dim(`backed up ${backup}`));
	console.log(`Firefox Developer Edition now opens the ${name} profile`);
}
