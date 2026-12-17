const LEGACY_ROAM_KEYS = [
	"clientId",
	"clientSecret",
	"accessToken",
	"refreshToken",
	"tokenExpiresAt",
];

export function stripLegacyRoamKeys(roam: unknown): unknown {
	if (!roam || typeof roam !== "object") return roam;
	const kept = { ...(roam as Record<string, unknown>) };
	for (const key of LEGACY_ROAM_KEYS) delete kept[key];
	return Object.keys(kept).length > 0 ? kept : undefined;
}
