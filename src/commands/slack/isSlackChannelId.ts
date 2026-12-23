/** Slack names are always lowercase, so an id is never mistaken for one. */
export function isSlackChannelId(value: string): boolean {
	return /^[CDGUW][A-Z0-9]{8,}$/.test(value);
}
