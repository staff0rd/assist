export function serverUnreachable(server: string): Error {
	return new Error(
		`assist web server unreachable at ${server}; start it with \`assist sessions web\``,
	);
}
