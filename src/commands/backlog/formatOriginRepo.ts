export function formatOriginRepo(origin: string): string {
	if (origin.startsWith("local:")) return origin;
	const slash = origin.indexOf("/");
	return slash === -1 ? origin : origin.slice(slash + 1);
}
