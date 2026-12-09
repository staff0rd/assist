type Policies = Record<string, unknown>;

const EXTENSION_ID = "assist@staff0rd.github.io";
const WEB_SERVER_ORIGIN = "http://localhost:3100";

function asObject(value: unknown): Policies {
	return value && typeof value === "object" && !Array.isArray(value)
		? (value as Policies)
		: {};
}

function withOrigin(value: unknown): string[] {
	const allow = Array.isArray(value)
		? value.filter((origin): origin is string => typeof origin === "string")
		: [];
	return allow.includes(WEB_SERVER_ORIGIN)
		? allow
		: [...allow, WEB_SERVER_ORIGIN];
}

/**
 * normal_installed (not force_installed) so the options page's Install link
 * can replace the add-on in place from the web server without a restart.
 */
export function firefoxPolicies(existing: Policies, xpiUrl: string): Policies {
	const installPermission = asObject(existing.InstallAddonsPermission);
	return {
		...existing,
		ExtensionSettings: {
			...asObject(existing.ExtensionSettings),
			[EXTENSION_ID]: {
				installation_mode: "normal_installed",
				install_url: xpiUrl,
				updates_disabled: true,
			},
		},
		InstallAddonsPermission: {
			...installPermission,
			Allow: withOrigin(installPermission.Allow),
		},
		Preferences: {
			...asObject(existing.Preferences),
			"xpinstall.signatures.required": { Value: false, Status: "locked" },
		},
	};
}
