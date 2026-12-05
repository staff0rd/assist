export function renderManualChecksSection(manualChecks: string[]): string[] {
	if (manualChecks.length === 0) return [];
	return [
		"## Manual checks (raised during Review)",
		manualChecks.map((check) => `- ${check}`).join("\n"),
	];
}
