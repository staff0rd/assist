import type { Session } from "./types";

export function forgetRestoredRank(
	session: Session,
	previewKey: string | undefined,
): void {
	const ranks = session.restoredPreviewRanks;
	if (previewKey === undefined || ranks?.[previewKey] === undefined) return;
	const { [previewKey]: _, ...rest } = ranks;
	session.restoredPreviewRanks =
		Object.keys(rest).length > 0 ? rest : undefined;
}
