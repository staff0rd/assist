import { assistServerUrl } from "./assistServerUrl";

const UPDATES_TIMEOUT_MS = 5_000;

type LocalBuild = { version: string; installLink?: string };

/** Resolves to `{}` when the server has no local build, `undefined` when it can't be reached. */
export async function fetchLatestExtension(): Promise<
	{ build?: LocalBuild } | undefined
> {
	try {
		const server = await assistServerUrl();
		const response = await fetch(`${server}/api/updates`, {
			signal: AbortSignal.timeout(UPDATES_TIMEOUT_MS),
		});
		if (!response.ok) return undefined;
		const body = (await response.json()) as {
			extension?: { latest?: unknown; installLink?: unknown };
		};
		if (!body.extension) return undefined;
		const { latest, installLink } = body.extension;
		if (typeof latest !== "string") return {};
		return {
			build: {
				version: latest,
				installLink:
					typeof installLink === "string"
						? new URL(installLink, `${server}/`).href
						: undefined,
			},
		};
	} catch {
		return undefined;
	}
}
