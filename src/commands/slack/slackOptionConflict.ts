import type { SlackThreadRef } from "./parseSlackThreadRef";

export type PostSlackMessageOptions = {
	body?: string;
	parts?: string[];
	channelId?: string;
	thread?: SlackThreadRef;
	alsoToChannel?: boolean;
};

export function slackOptionConflict({
	body,
	parts,
	thread,
	alsoToChannel,
}: PostSlackMessageOptions): string | undefined {
	if (body?.trim() && parts?.length)
		return "Error: --parts cannot be combined with --body.";
	if (alsoToChannel && !thread)
		return "Error: --also-to-channel needs --thread.";
	return undefined;
}
