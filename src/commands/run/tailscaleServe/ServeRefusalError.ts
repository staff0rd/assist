/** The server must not start. The first line names the problem, the rest say
 * how to fix it. */
export class ServeRefusalError extends Error {
	constructor(
		problem: string,
		readonly fix: string[],
	) {
		super(problem);
		this.name = "ServeRefusalError";
	}
}
