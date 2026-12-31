export function parsePort(
	raw: string | undefined,
	flag = "--port",
): number | undefined {
	if (raw === undefined) return undefined;
	const port = Number(raw);
	if (!Number.isInteger(port) || port <= 0 || port > 65535) {
		console.error(
			`${flag} must be a positive integer up to 65535, got "${raw}"`,
		);
		process.exit(1);
	}
	return port;
}
