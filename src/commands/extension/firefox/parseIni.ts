export type IniSection = { name: string; entries: [string, string][] };

export function parseIni(text: string): IniSection[] {
	const sections: IniSection[] = [];
	for (const raw of text.split(/\r?\n/)) {
		const line = raw.trim();
		const header = /^\[(.+)\]$/.exec(line);
		if (header) sections.push({ name: header[1], entries: [] });
		else if (line.includes("=") && sections.length > 0) {
			const at = line.indexOf("=");
			sections.at(-1)?.entries.push([line.slice(0, at), line.slice(at + 1)]);
		}
	}
	return sections;
}
