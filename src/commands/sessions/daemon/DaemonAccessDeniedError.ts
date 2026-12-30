export class DaemonAccessDeniedError extends Error {
	readonly code: string;

	constructor(code: string, cause: unknown) {
		super(`Access to the running sessions daemon was denied (${code})`, {
			cause,
		});
		this.name = "DaemonAccessDeniedError";
		this.code = code;
	}
}
