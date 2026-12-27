const FIRST_PORT = 3100;
const PORT_COUNT = 20;
const PROBE_MS = 1500;

let lastFound: string | undefined;

async function isAssistServer(
	server: string,
	timeoutMs: number,
): Promise<boolean> {
	try {
		const response = await fetch(`${server}/api/health`, {
			cache: "no-store",
			signal: AbortSignal.timeout(timeoutMs),
		});
		if (!response.ok) return false;
		const body = (await response.json()) as { nodeName?: unknown };
		return typeof body.nodeName === "string";
	} catch {
		return false;
	}
}

/** Finds an assist web server on this computer's usual ports, since the tray can run one on any of them. Sticks with the one found last while it still answers. */
export async function discoverAssistServer(
	timeoutMs = PROBE_MS,
): Promise<string | undefined> {
	const candidates = Array.from(
		{ length: PORT_COUNT },
		(_, i) => `http://localhost:${FIRST_PORT + i}`,
	);
	const answers = await Promise.all(
		candidates.map((server) => isAssistServer(server, timeoutMs)),
	);
	const found = candidates.filter((_, i) => answers[i]);
	lastFound = found.find((server) => server === lastFound) ?? found[0];
	return lastFound;
}
