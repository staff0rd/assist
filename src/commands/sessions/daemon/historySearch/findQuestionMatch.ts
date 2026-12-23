import type { HistorySnippet } from "../../shared/HistorySnippet";
import { readTranscriptEchoes } from "../readTranscriptEchoes";
import { findTitleMatch } from "./findTranscriptMatch";

/* why: declining a form delivers a message that doesn't quote its questions,
 * so they are only searchable in the recorded reply. */
export async function findQuestionMatch(
	conversationId: string,
	query: string,
): Promise<HistorySnippet | null> {
	const echoes = await readTranscriptEchoes(conversationId);
	const questions = echoes.flatMap((echo) =>
		(echo.replies ?? []).flatMap((reply) => reply.questions),
	);
	for (const question of questions) {
		const snippet = findTitleMatch(question, query);
		if (snippet) return snippet;
	}
	return null;
}
