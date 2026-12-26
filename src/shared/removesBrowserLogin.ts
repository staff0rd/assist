const REMOVE_RE = /^assist\s+browser\s+logins\b.*\sremove\b/;

export function removesBrowserLogin(command: string): boolean {
	return REMOVE_RE.test(command);
}
