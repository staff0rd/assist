export function slackChannelLabel(channel: string, channelId: string): string {
	return channel === channelId ? channelId : `${channel} (${channelId})`;
}
