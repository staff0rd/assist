import { assistServerUrl } from "./assistServerUrl";

const UPDATES_TIMEOUT_MS = 5_000;

type Unsigned = { version: string; signing: "pending" | "failed" };

type LatestExtension = {
	version: string;
	installLink?: string;
	unsigned?: Unsigned;
};

function parseUnsigned(value: unknown): Unsigned | undefined {
	const { version, signing } = (value ?? {}) as Record<string, unknown>;
	if (typeof version !== "string") return undefined;
	if (signing !== "pending" && signing !== "failed") return undefined;
	return { version, signing };
}

export async function fetchLatestExtension(): Promise<
	LatestExtension | undefined
> {
	try {
		const response = await fetch(`${await assistServerUrl()}/api/updates`, {
			signal: AbortSignal.timeout(UPDATES_TIMEOUT_MS),
		});
		if (!response.ok) return undefined;
		const body = (await response.json()) as {
			extension?: {
				latest?: unknown;
				installLink?: unknown;
				unsigned?: unknown;
			};
		};
		const latest = body.extension?.latest;
		if (typeof latest !== "string") return undefined;
		const installLink = body.extension?.installLink;
		return {
			version: latest,
			installLink: typeof installLink === "string" ? installLink : undefined,
			unsigned: parseUnsigned(body.extension?.unsigned),
		};
	} catch {
		return undefined;
	}
}
