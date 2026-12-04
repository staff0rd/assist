import { getCachedOriginAsync } from "./getCachedOrigin";

/** Map each origin to the first of `cwds` that is a checkout of it. */
export async function cwdsByOrigin(
	cwds: string[],
): Promise<Map<string, string>> {
	const origins = await Promise.all(cwds.map(getCachedOriginAsync));
	const byOrigin = new Map<string, string>();
	cwds.forEach((cwd, i) => {
		if (!byOrigin.has(origins[i])) byOrigin.set(origins[i], cwd);
	});
	return byOrigin;
}
