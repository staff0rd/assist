const SITE_ORIGIN = /^https:\/\/\*\.([^/*]+)\/\*$/;

export function grantedDomains(origins: string[]): string[] {
	return origins.flatMap((origin) => {
		const match = SITE_ORIGIN.exec(origin);
		return match ? [match[1]] : [];
	});
}
