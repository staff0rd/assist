import type { SlackThreadRef } from "./parseSlackThreadRef";

export type PostSlackMessageOptions = {
	body?: string;
	parts?: string[];
	thread?: SlackThreadRef;
	alsoToChannel?: boolean;
};

export function slackOptionConflict({
	body,
	parts,
	thread,
	alsoToChannel,
}: PostSlackMessageOptions): string | undefined {
	const hasParts = parts !== undefined && parts.length > 0;
	if (body?.trim() && hasParts)
		return "Error: --parts cannot be combined with --body.";
	if (alsoToChannel && !thread)
		return "Error: --also-to-channel needs --thread.";
	if (alsoToChannel && hasParts)
		return "Error: --also-to-channel cannot be combined with --parts.";
	return undefined;
}
