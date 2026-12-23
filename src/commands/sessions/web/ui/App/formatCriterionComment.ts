import type { CriterionComment } from "../AcceptanceCriteriaOutline/CriterionComment";
import { criteriaReference } from "./criteriaReference";
import { formatBlockquoteComment } from "./formatBlockquoteComment";

export function formatCriterionComment({
	quote,
	numbers,
	note,
}: CriterionComment): string {
	return `On ${criteriaReference(numbers)}:\n\n${formatBlockquoteComment(quote, note)}`;
}
