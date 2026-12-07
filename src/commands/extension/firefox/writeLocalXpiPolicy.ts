import { existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { localXpiPath } from "../localXpiPath";
import { packExtension } from "../packExtension";
import type { PolicyTarget } from "./developerEditionPolicyTarget";
import { writePoliciesFile } from "./writePoliciesFile";
import { POLICY_KEY, writeRegistryPolicies } from "./writeRegistryPolicies";

export async function writeLocalXpiPolicy(target: PolicyTarget) {
	const xpi = localXpiPath();
	if (!existsSync(xpi)) await packExtension();
	const { changed, where } = writePolicy(target, pathToFileURL(xpi).href);
	console.log(
		changed
			? `wrote the Firefox policy to ${where}`
			: `the Firefox policy at ${where} is already up to date`,
	);
	return xpi;
}

function writePolicy(target: PolicyTarget, xpiUrl: string) {
	return target.kind === "file"
		? { changed: writePoliciesFile(target.path, xpiUrl), where: target.path }
		: { changed: writeRegistryPolicies(xpiUrl), where: POLICY_KEY };
}
