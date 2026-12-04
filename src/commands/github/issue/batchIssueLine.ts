import type { PreviewMetadata } from "../../sessions/shared/SessionInfoBase";
import { BATCH_SEPARATOR, batchMetadataPhrase } from "./batchMetadataPhrase";
import type { ResolvedBatchIssue } from "./ResolvedBatchIssue";

function indentedBody(body: string, marker: string): string {
	const indent = " ".repeat(marker.length + 1);
	return body
		.split("\n")
		.map((line) => (line.trim() ? `${indent}${line}` : ""))
		.join("\n");
}

export function batchIssueLine(
	issue: ResolvedBatchIssue,
	index: number,
	metadata: PreviewMetadata[],
): string {
	const marker = `${index + 1}.`;
	const line = [
		`${marker} ${issue.title}`,
		...metadata.map(batchMetadataPhrase),
	].join(BATCH_SEPARATOR);
	const body = issue.body.trim();
	return body ? `${line}\n\n${indentedBody(body, marker)}` : line;
}
