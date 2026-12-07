import { existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import chalk from "chalk";
import { detectPlatform } from "../../../lib/detectPlatform";
import { localXpiPath } from "../localXpiPath";
import { packExtension } from "../packExtension";
import {
	type PolicyTarget,
	developerEditionPolicyTarget,
} from "./developerEditionPolicyTarget";
import { firefoxSetupRefusal } from "./firefoxSetupRefusal";
import { writePoliciesFile } from "./writePoliciesFile";
import { POLICY_KEY, writeRegistryPolicies } from "./writeRegistryPolicies";

function writePolicy(target: PolicyTarget, xpiUrl: string) {
	return target.kind === "file"
		? { changed: writePoliciesFile(target.path, xpiUrl), where: target.path }
		: { changed: writeRegistryPolicies(xpiUrl), where: POLICY_KEY };
}

export async function firefoxSetup(): Promise<void> {
	const platform = detectPlatform();
	const target = developerEditionPolicyTarget({ platform });
	const refusal = firefoxSetupRefusal(platform, target);
	if (refusal || !target) {
		console.error(chalk.red(refusal));
		process.exitCode = 1;
		return;
	}
	const xpi = localXpiPath();
	if (!existsSync(xpi)) await packExtension();
	const { changed, where } = writePolicy(target, pathToFileURL(xpi).href);
	console.log(
		changed
			? `wrote the Firefox policy to ${where}`
			: `the Firefox policy at ${where} is already up to date`,
	);
	console.log(
		chalk.dim(
			`restart Firefox Developer Edition to force-install ${xpi} with signature checks off`,
		),
	);
}
