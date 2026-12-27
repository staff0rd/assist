export function serverUnreachable(server: string): string {
	return `assist web server unreachable at ${server}; start one with \`assist sessions web\`, or set its URL in the assist extension options (click the assist toolbar icon)`;
}
