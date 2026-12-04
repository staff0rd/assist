import type { PreviewMetadata } from "../../sessions/shared/SessionInfoBase";
import { BATCH_SEPARATOR, batchMetadataPhrase } from "./batchMetadataPhrase";
import type { ResolvedBatchIssue } from "./ResolvedBatchIssue";

const BODY_INDENT = "   ";

function indentedBody(body: string): string {
	return body
		.split("\n")
		.map((line) => (line.trim() ? `${BODY_INDENT}${line}` : ""))
		.join("\n");
}

export function batchIssueLine(
	issue: ResolvedBatchIssue,
	index: number,
	metadata: PreviewMetadata[],
): string {
	const line = [
		`${index + 1}. ${issue.title}`,
		...metadata.map(batchMetadataPhrase),
	].join(BATCH_SEPARATOR);
	const body = issue.body.trim();
	return body ? `${line}\n\n${indentedBody(body)}` : line;
}
