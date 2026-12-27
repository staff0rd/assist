import type { GrantRequest } from "./types";

export function grantWants({
	domain,
	subject,
}: Pick<GrantRequest, "domain" | "subject">): string {
	return subject === "site" ? `act on ${domain}` : "take screenshots";
}
