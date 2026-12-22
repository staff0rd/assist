export function alsoToChannelText(alsoToChannel: boolean): string {
	return `Also send to channel: ${alsoToChannel ? "yes" : "no"} (reply_broadcast ${alsoToChannel})`;
}
