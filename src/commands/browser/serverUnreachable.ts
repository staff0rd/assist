export function serverUnreachable(server: string): Error {
	return new Error(
		`assist web server unreachable at ${server}; start it with \`assist sessions web\`, or pass \`--server <url>\` to reach one elsewhere`,
	);
}
