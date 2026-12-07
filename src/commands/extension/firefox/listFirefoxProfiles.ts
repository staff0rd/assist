import { iniValue } from "./iniValue";
import { parseIni } from "./parseIni";

export type FirefoxProfile = {
	name: string;
	path: string;
	defaultFor: string[];
};

export function listFirefoxProfiles(profilesIni: string): FirefoxProfile[] {
	const sections = parseIni(profilesIni);
	const installs = sections
		.filter((section) => section.name.startsWith("Install"))
		.map((section) => ({
			hash: section.name.slice("Install".length),
			default: iniValue(section, "Default"),
		}));
	return sections
		.filter((section) => /^Profile\d+$/.test(section.name))
		.flatMap((section) => {
			const name = iniValue(section, "Name");
			const path = iniValue(section, "Path");
			if (name === undefined || path === undefined) return [];
			const defaultFor = installs
				.filter((install) => install.default === path)
				.map((install) => install.hash);
			return [{ name, path, defaultFor }];
		});
}
