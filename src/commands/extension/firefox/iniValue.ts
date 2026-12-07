import type { IniSection } from "./parseIni";

export function iniValue(
	section: IniSection | undefined,
	key: string,
): string | undefined {
	return section?.entries.find(([name]) => name === key)?.[1];
}
