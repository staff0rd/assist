const CONFIRM_RE =
	/^assist\s+ask-docs\s(?:[\s\S]*\s)?["']?confirm["']?(?:\s|$)/;

export function confirmsDocsApproval(command: string): boolean {
	return CONFIRM_RE.test(command);
}
