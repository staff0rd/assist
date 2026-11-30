import { isAssistHost } from "../browserLink/isAssistHost";
import { grantedDomains } from "./grantedDomains";
import { siteDomain } from "./siteDomain";

type GrantDecision =
	| { kind: "assist" }
	| { kind: "granted"; domain: string }
	| { kind: "ask"; domain: string }
	| { kind: "unsupported" };

const ALL_HTTPS = new Set(["https://*/*", "<all_urls>", "*://*/*"]);

function httpsHost(url: string): string | undefined {
	try {
		const parsed = new URL(url);
		return parsed.protocol === "https:" ? parsed.hostname : undefined;
	} catch {
		return undefined;
	}
}

export function grantDecision(
	url: string | undefined,
	grantedOrigins: string[],
): GrantDecision {
	if (isAssistHost(url)) return { kind: "assist" };
	const host = url ? httpsHost(url) : undefined;
	if (!host) return { kind: "unsupported" };
	const granted =
		grantedOrigins.some((origin) => ALL_HTTPS.has(origin)) ||
		grantedDomains(grantedOrigins).some(
			(domain) => host === domain || host.endsWith(`.${domain}`),
		);
	return { kind: granted ? "granted" : "ask", domain: siteDomain(host) };
}
