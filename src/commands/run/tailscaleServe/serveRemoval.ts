/** Commands that remove only the clashing handlers: each path on its own when
 * the port also has a handler to keep, else the whole port. */
export function serveRemoval(
	portFlag: string,
	paths: string[],
	keepsOthers: boolean,
): string[] {
	const command = `tailscale.exe serve ${portFlag}`;
	return keepsOthers
		? paths.map((path) => `${command} --set-path=${path} off`)
		: [`${command} off`];
}
