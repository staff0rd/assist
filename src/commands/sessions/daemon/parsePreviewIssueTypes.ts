import type { PreviewIssueTypes } from "../shared/SessionInfoBase";

export function parsePreviewIssueTypes(
	value: unknown,
): PreviewIssueTypes | undefined {
	const { options, selected } = (value ?? {}) as Record<string, unknown>;
	if (!Array.isArray(options)) return undefined;
	const names = options.filter(
		(name): name is string => typeof name === "string",
	);
	if (names.length === 0) return undefined;
	return {
		options: names,
		selected:
			typeof selected === "string" && names.includes(selected)
				? selected
				: null,
	};
}
