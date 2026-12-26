import { DEFAULT_WEB_SERVER } from "../../../shared/webServers/resolveWebServer";

type Policies = Record<string, unknown>;

const EXTENSION_ID = "assist@staff0rd.github.io";

/** The top-level policies `firefoxPolicies` sets, which a store that keeps each policy apart must write. */
export const MANAGED_POLICIES = [
	"ExtensionSettings",
	"InstallAddonsPermission",
	"Preferences",
	"OverrideFirstRunPage",
	"OverridePostUpdatePage",
	"DontCheckDefaultBrowser",
];

function asObject(value: unknown): Policies {
	return value && typeof value === "object" && !Array.isArray(value)
		? (value as Policies)
		: {};
}

function withOrigin(value: unknown, origin: string): string[] {
	const allow = Array.isArray(value)
		? value.filter((origin): origin is string => typeof origin === "string")
		: [];
	return allow.includes(origin) ? allow : [...allow, origin];
}

/**
 * normal_installed (not force_installed) so the options page's Install link
 * can replace the add-on in place from the web server without a restart.
 * First-run, post-update and default-browser screens are suppressed because
 * nobody is there to dismiss them in an agent profile.
 */
export function firefoxPolicies(
	existing: Policies,
	xpiUrl: string,
	webServer = DEFAULT_WEB_SERVER,
): Policies {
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
			Allow: withOrigin(installPermission.Allow, new URL(webServer).origin),
		},
		Preferences: {
			...asObject(existing.Preferences),
			"xpinstall.signatures.required": { Value: false, Status: "locked" },
			"browser.aboutwelcome.enabled": { Value: false, Status: "locked" },
		},
		OverrideFirstRunPage: "",
		OverridePostUpdatePage: "",
		DontCheckDefaultBrowser: true,
	};
}
