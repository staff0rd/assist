import type { RunTool } from "./runTool";

const PLIST_HEADER = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">`;

function plistBody(xml: string): string {
	return /<plist[^>]*>([\s\S]*)<\/plist>/.exec(xml)?.[1].trim() ?? "";
}

/**
 * Reads the named keys of a macOS defaults domain as JSON. Each key is pulled
 * out as XML first because `plutil` refuses to print a bare string or boolean
 * as JSON, and the domain may hold values JSON cannot represent.
 */
export function readDefaultsPolicies(
	run: RunTool,
	domain: string,
	names: string[],
): Record<string, unknown> {
	const exported = run("defaults", ["export", domain, "-"]);
	if (!exported.ok) return {};
	const entries = names.flatMap((name) => {
		const { ok, output } = run(
			"plutil",
			["-extract", name, "xml1", "-o", "-", "-"],
			exported.output,
		);
		return ok ? [`<key>${name}</key>${plistBody(output)}`] : [];
	});
	if (entries.length === 0) return {};
	const { ok, output } = run(
		"plutil",
		["-convert", "json", "-o", "-", "-"],
		`${PLIST_HEADER}<plist version="1.0"><dict>${entries.join("")}</dict></plist>`,
	);
	return ok ? (JSON.parse(output) as Record<string, unknown>) : {};
}
