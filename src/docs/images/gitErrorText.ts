export function gitErrorText(error: unknown): string {
	const { stderr, message } = error as Error & { stderr?: string };
	return stderr?.trim() || message;
}
