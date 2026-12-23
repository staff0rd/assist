import { contentText } from "./loadComments/contentText";
import { keptText } from "./loadComments/keptText";
import { carryOverComments } from "./loadComments/carryOverComments";
import {
	clearPersistedComments,
	loadPersistedComments,
	type PersistedComment,
	savePersistedComments,
} from "../PersistedComment";

export function loadComments(
	requestId: string,
	supersedes: string | undefined,
	content: HTMLElement | null,
): PersistedComment[] {
	const saved = loadPersistedComments(requestId);
	if (saved.length > 0 || !supersedes || !content) return saved;
	const kept = keptText(content);
	const carried = loadPersistedComments(supersedes).flatMap((comment) => {
		const found = carryOverComments([comment], kept.text).map((c) => ({
			...c,
			start: kept.toContent(c.start),
			end: kept.toContent(c.end - 1) + 1,
		}));
		return found.length > 0
			? found
			: carryOverComments([comment], contentText(content));
	});
	savePersistedComments(requestId, carried);
	clearPersistedComments(supersedes);
	return carried;
}
