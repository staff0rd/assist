type Origins = { origins: string[] };

export type SitePermissions = {
	getAll: () => Promise<{ origins?: string[] }>;
	request: (permissions: Origins) => Promise<boolean>;
	remove: (permissions: Origins) => Promise<boolean>;
	onAdded?: { addListener: (listener: () => void) => void };
	onRemoved?: { addListener: (listener: () => void) => void };
};

export function sitePermissions(): SitePermissions | undefined {
	return (globalThis as { browser?: { permissions?: SitePermissions } }).browser
		?.permissions;
}
