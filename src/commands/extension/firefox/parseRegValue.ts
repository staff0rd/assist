export function parseRegValue(output: string, name: string): unknown {
	const match = output.match(
		new RegExp(`^\\s*${name}\\s+REG_(?:MULTI_)?SZ\\s+(.*)$`, "m"),
	);
	if (!match) return undefined;
	try {
		return JSON.parse(match[1].replace(/\\0$/, ""));
	} catch {
		return undefined;
	}
}
