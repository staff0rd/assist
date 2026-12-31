export function normaliseUrlPath(path: string | undefined): string {
	if (!path) return "";
	return path.startsWith("/") ? path : `/${path}`;
}
