import { randomUUID } from "node:crypto";

const CLAIM_MS = 5 * 60_000;

/** One-time codes that let the browser opened on one say it is the agent's. */
export function createAgentClaims(now = Date.now) {
	const claims = new Map<string, { profile: string; expiresAt: number }>();
	return {
		issue(profile: string): string {
			for (const [code, { expiresAt }] of claims)
				if (expiresAt <= now()) claims.delete(code);
			const code = randomUUID();
			claims.set(code, { profile, expiresAt: now() + CLAIM_MS });
			return code;
		},
		/** The profile a code was issued for, once. */
		redeem(code: string): string | undefined {
			const claim = claims.get(code);
			claims.delete(code);
			return claim && claim.expiresAt > now() ? claim.profile : undefined;
		},
	};
}
