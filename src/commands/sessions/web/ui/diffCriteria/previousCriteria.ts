import { convertAcceptanceCriteria } from "../convertAcceptanceCriteria";
import {
	type AcceptanceCriterion,
	splitAcceptanceCriteria,
} from "../splitAcceptanceCriteria";
import { unixLines } from "../unixLines";

export function previousCriteria(previousBody: string): AcceptanceCriterion[] {
	const body = unixLines(previousBody);
	const section =
		splitAcceptanceCriteria(body) ??
		splitAcceptanceCriteria(convertAcceptanceCriteria(body));
	return section?.items ?? [];
}
