import { type IniSection, parseIni } from "./parseIni";
import { serializeIni } from "./serializeIni";

function setInstallSection(
	sections: IniSection[],
	name: string,
	path: string,
): IniSection[] {
	const entries: [string, string][] = [
		["Default", path],
		["Locked", "1"],
	];
	const existing = sections.find((section) => section.name === name);
	if (!existing) return [...sections, { name, entries }];
	return sections.map((section) =>
		section === existing
			? {
					name,
					entries: [
						...entries,
						...section.entries.filter(
							([key]) => key !== "Default" && key !== "Locked",
						),
					],
				}
			: section,
	);
}

function eolOf(text: string): string {
	return text.includes("\r\n") ? "\r\n" : "\n";
}

export function pointInstallAtProfile(
	files: { profiles: string; installs: string },
	installHash: string,
	path: string,
): { profiles: string; installs: string } {
	const profiles = setInstallSection(
		parseIni(files.profiles),
		`Install${installHash}`,
		path,
	);
	const installs = setInstallSection(
		parseIni(files.installs),
		installHash,
		path,
	);
	return {
		profiles: serializeIni(profiles, eolOf(files.profiles)),
		installs: serializeIni(installs, eolOf(files.installs || files.profiles)),
	};
}
