export function siteDomain(hostname: string): string {
	return hostname.toLowerCase().replace(/^www\./, "");
}
