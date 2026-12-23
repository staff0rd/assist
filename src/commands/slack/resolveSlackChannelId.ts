import { isSlackChannelId } from "./isSlackChannelId";
import type { SlackThreadRef } from "./parseSlackThreadRef";

type SlackChannelSources = {
	channel: string;
	channelId?: string;
	thread?: SlackThreadRef;
};

export function resolveSlackChannelId({
	channel,
	channelId,
	thread,
}: SlackChannelSources): string {
	const given = [
		channelId,
		isSlackChannelId(channel) ? channel : undefined,
		thread?.channelId,
	].filter((id) => id !== undefined);
	const [id, ...others] = new Set(given);
	if (id && others.length === 0) return id;

	console.error(
		id
			? `Error: the channel, --channel-id and --thread name different Slack channels: ${[id, ...others].join(", ")}.`
			: `Error: ${channel} needs its Slack id before it can be previewed. Look it up with slack_search_channels (slack_search_users for a person), then re-run with --channel-id <id>.`,
	);
	process.exit(1);
}
