type Manifest = {
	host_permissions?: string[];
	content_scripts?: { matches?: string[] }[];
};

export function manifestOrigins(): Set<string> {
	let manifest: Manifest | undefined;
	try {
		manifest = (
			globalThis as { browser?: { runtime?: { getManifest?: () => Manifest } } }
		).browser?.runtime?.getManifest?.();
	} catch {
		manifest = undefined;
	}
	return new Set([
		...(manifest?.host_permissions ?? []),
		...(manifest?.content_scripts ?? []).flatMap(
			(script) => script.matches ?? [],
		),
	]);
}
