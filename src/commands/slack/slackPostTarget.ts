import { loadConfig } from "../../shared/loadConfig";
import { resolveSlackChannelId } from "./resolveSlackChannelId";
import { slackChannelLabel } from "./slackChannelLabel";
import type { PostSlackMessageOptions } from "./slackOptionConflict";

// why: the configured channel's name must not stand in for an id given without one
export function slackPostChannel(
	channelArg: string | undefined,
	{ channelId, thread }: PostSlackMessageOptions,
): string {
	return (
		channelArg ??
		channelId ??
		thread?.channelId ??
		loadConfig().slack?.channel ??
		""
	).trim();
}

export function slackPostTarget(
	channel: string,
	{ channelId: givenId, thread, alsoToChannel }: PostSlackMessageOptions,
) {
	const channelId = resolveSlackChannelId({
		channel,
		channelId: givenId,
		thread,
	});
	const label = slackChannelLabel(channel, channelId);
	return {
		channel,
		channelId,
		thread,
		target: thread ? `${label} (thread_ts ${thread.ts})` : label,
		alsoToChannel: alsoToChannel === true,
	};
}
