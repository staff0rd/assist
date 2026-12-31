import {
	noOtherPreviewsOpen,
	openPreviewsNote,
} from "../shared/openPreviewsNote";
import type { Session } from "./types";

/** Ends a preview result with what is still open, leaving out the preview of the command that finished, which can outlast it for a moment. */
export function openPreviewsClosing(
	session: Session | undefined,
	finishedRef?: string,
): string {
	const open = (session?.openPreviewEntries ?? []).filter(
		({ ref }) => ref === undefined || ref !== finishedRef,
	);
	return openPreviewsNote(open.map((e) => e.preview)) ?? noOtherPreviewsOpen;
}
