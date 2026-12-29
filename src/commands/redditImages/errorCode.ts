/** The error's code alone, since its message can name local paths. */
export function errorCode(error: unknown): string | undefined {
	const { code } = error as NodeJS.ErrnoException;
	return typeof code === "string" && /^[A-Z][A-Z_]+$/.test(code)
		? code
		: undefined;
}
