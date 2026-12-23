import chalk from "chalk";
import { detectPlatform } from "../../../lib/detectPlatform";
import { developerEditionPolicyTarget } from "./developerEditionPolicyTarget";
import { firefoxDataDir } from "./firefoxDataDir";
import { firefoxProfileRefusal } from "./firefoxProfileRefusal";
import { firefoxSetupRefusal } from "./firefoxSetupRefusal";
import { isFirefoxRunning } from "./isFirefoxRunning";
import { printFirefoxProfiles } from "./printFirefoxProfiles";
import { installNames } from "./installNames";
import { readProfiles } from "./readProfiles";
import { migrateToProfile } from "./migrateToProfile";
import { writeLocalXpiPolicy } from "./writeLocalXpiPolicy";
import { refuse } from "./refuse";

export async function firefoxSetup(options: { profile?: string } = {}) {
	const platform = detectPlatform();
	const target = developerEditionPolicyTarget({ platform });
	const refusal = firefoxSetupRefusal(platform, target);
	if (refusal || !target) return refuse(refusal);
	const dataDir = firefoxDataDir(platform);
	const profiles = readProfiles(dataDir);
	const chosen = profiles.find((profile) => profile.name === options.profile);
	if (options.profile !== undefined) {
		const profileRefusal = firefoxProfileRefusal(
			options.profile,
			profiles,
			(await isFirefoxRunning(platform)) === true,
		);
		if (profileRefusal) return refuse(profileRefusal);
	}
	const xpi = await writeLocalXpiPolicy(target).catch((error: Error) => {
		refuse(error.message);
	});
	if (!xpi) return;
	if (chosen && dataDir)
		migrateToProfile(dataDir, target, chosen.path, chosen.name);
	else printFirefoxProfiles(profiles, installNames(platform, target));
	console.log(
		chalk.dim(
			`restart Firefox Developer Edition to install ${xpi} with signature checks off`,
		),
	);
}
