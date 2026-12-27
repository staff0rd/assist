import { createServer } from "node:net";

/** Why this computer cannot listen on `address`, or undefined when it can. */
export function findBindError(address: string): Promise<string | undefined> {
	return new Promise((resolve) => {
		const probe = createServer();
		probe.once("error", (error: NodeJS.ErrnoException) =>
			resolve(error.code ?? error.message),
		);
		probe.listen(0, address, () => probe.close(() => resolve(undefined)));
	});
}
