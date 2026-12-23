import type { PreviewMetadata } from "../../sessions/shared/SessionInfoBase";

export const BATCH_SEPARATOR = " · ";

const PHRASES: Record<string, string> = {
	Repository: "in",
	Type: "type",
	Parent: "parent",
	Project: "project",
	Status: "status",
	Labels: "labelled",
	Milestone: "milestone",
	Assignees: "assigned",
	"Add blocked by": "blocked by",
};

function linked({ value, url }: PreviewMetadata): string {
	return url ? `[${value}](${url})` : value;
}

export function sharedMetadataEntry(item: PreviewMetadata): string {
	const label = item.label === "Add blocked by" ? "Blocked by" : item.label;
	return `**${label}:** ${linked(item)}`;
}

export function batchMetadataPhrase(item: PreviewMetadata): string {
	const phrase = PHRASES[item.label] ?? item.label.toLowerCase();
	return `${phrase} ${linked(item)}`;
}
