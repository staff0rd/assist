const CHANGE_RE = /^assist\s+browser\s+tabs\b.*\s--(open|close|focus)\b/;

export function changesBrowserTabs(command: string): boolean {
	return CHANGE_RE.test(command);
}
