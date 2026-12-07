type Policies = Record<string, unknown>;

const EXTENSION_ID = "assist@staff0rd.github.io";

function asObject(value: unknown): Policies {
	return value && typeof value === "object" && !Array.isArray(value)
		? (value as Policies)
		: {};
}

export function firefoxPolicies(existing: Policies, xpiUrl: string): Policies {
	return {
		...existing,
		ExtensionSettings: {
			...asObject(existing.ExtensionSettings),
			[EXTENSION_ID]: {
				installation_mode: "force_installed",
				install_url: xpiUrl,
				updates_disabled: true,
			},
		},
		Preferences: {
			...asObject(existing.Preferences),
			"xpinstall.signatures.required": { Value: false, Status: "locked" },
		},
	};
}
