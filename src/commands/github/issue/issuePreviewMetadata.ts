import type { PreviewMetadata } from "../../sessions/shared/SessionInfoBase";
import { blockedByPreviewMetadata } from "./blockedByPreviewMetadata";
import type { CreateIssueMetadata } from "./resolveCreateIssueMetadata";

export function issuePreviewMetadata(
	resolved: CreateIssueMetadata | undefined,
): PreviewMetadata[] {
	if (!resolved) return [];
	const { target, issueType, parent, project, labels, milestone, assignees } =
		resolved;
	const slug = `${target.owner}/${target.repo}`;
	const items: PreviewMetadata[] = [{ label: "Repository", value: slug }];
	if (issueType) items.push({ label: "Type", value: issueType.name });
	if (parent)
		items.push({
			label: "Parent",
			value: `${parent.owner}/${parent.repo}#${parent.number}`,
			url: `https://github.com/${parent.owner}/${parent.repo}/issues/${parent.number}`,
		});
	if (project)
		items.push({
			label: "Project",
			value: `${project.number} (${project.title})`,
		});
	if (project?.status)
		items.push({ label: "Status", value: project.status.optionName });
	if (labels?.length) items.push({ label: "Labels", value: labels.join(", ") });
	if (milestone) items.push({ label: "Milestone", value: milestone });
	if (assignees?.length)
		items.push({ label: "Assignees", value: assignees.join(", ") });
	for (const link of resolved.blockedBy ?? [])
		items.push(blockedByPreviewMetadata(slug, { ...link, action: "add" }));
	return items;
}
