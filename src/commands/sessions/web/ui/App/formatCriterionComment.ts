import type { CriterionComment } from "../AcceptanceCriteriaOutline/CriterionComment";
import { formatBlockquoteComment } from "./formatBlockquoteComment";

export function formatCriterionComment({
	quote,
	number,
	note,
}: CriterionComment): string {
	return `On acceptance criterion ${number}:\n\n${formatBlockquoteComment(quote, note)}`;
}
