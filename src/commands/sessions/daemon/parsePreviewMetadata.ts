import type { PreviewMetadata } from "../shared/SessionInfoBase";

export function parsePreviewMetadata(
	value: unknown,
): PreviewMetadata[] | undefined {
	if (!Array.isArray(value)) return undefined;
	const items = value.flatMap((entry): PreviewMetadata[] => {
		const {
			label,
			value: text,
			url,
			icon,
			struck,
		} = (entry ?? {}) as Record<string, unknown>;
		if (typeof label !== "string" || typeof text !== "string") return [];
		return [
			{
				label,
				value: text,
				...(typeof url === "string" && { url }),
				...(icon === "blocked" && { icon }),
				...(struck === true && { struck }),
			},
		];
	});
	return items.length > 0 ? items : undefined;
}
