import type { IniSection } from "./parseIni";

export function serializeIni(sections: IniSection[], eol = "\n"): string {
	return sections
		.map((section) =>
			[
				`[${section.name}]`,
				...section.entries.map(([key, value]) => `${key}=${value}`),
			].join(eol),
		)
		.map((block) => `${block}${eol}`)
		.join(eol);
}
