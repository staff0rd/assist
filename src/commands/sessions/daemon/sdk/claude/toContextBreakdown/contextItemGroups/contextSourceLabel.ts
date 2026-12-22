const labels: Record<string, string> = {
	userSettings: "user",
	projectSettings: "project",
	localSettings: "local",
	policySettings: "managed",
	flagSettings: "flag",
	syncedSkills: "synced",
};

export function contextSourceLabel(source: string): string {
	return labels[source] ?? source;
}
