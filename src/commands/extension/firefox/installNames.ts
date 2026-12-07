import type { PolicyTarget } from "./developerEditionPolicyTarget";
import { firefoxInstallHash } from "./firefoxInstallHash";
import { releaseFirefoxInstallDir } from "./releaseFirefoxInstallDir";

export function installNames(platform: string, target: PolicyTarget) {
	const release = releaseFirefoxInstallDir(platform);
	return {
		...(release && { [firefoxInstallHash(release)]: "Firefox" }),
		[firefoxInstallHash(target.installDir)]: "Firefox Developer Edition",
	};
}
