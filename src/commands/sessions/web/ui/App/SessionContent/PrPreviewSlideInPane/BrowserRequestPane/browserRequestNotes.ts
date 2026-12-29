import type { BrowserRequestDetails } from "../../../../../../shared/browserRequestSchema";

/** What the user should know before answering: `lead` is what stops them answering here. */
export function browserRequestNotes({
	allowIn,
	domain,
	script,
}: Pick<BrowserRequestDetails, "allowIn" | "domain" | "script">): {
	lead?: string;
	small: string[];
} {
	if (allowIn === "outdated")
		return {
			lead: "The assist extension in this Firefox profile is too old to be answered from here, so this has to be allowed in Firefox on that computer.",
			small: [
				"Update the extension there, and later requests can be answered here.",
			],
		};
	if (allowIn === "firefox")
		return {
			lead: "This Firefox profile has not given assist access to all sites, so this has to be allowed in Firefox on that computer.",
			small: [
				"Turn on access to all websites in the assist extension's Permissions tab in about:addons there, and later requests can be answered here.",
			],
		};
	if (script !== undefined)
		return {
			small: [
				`Allowing for 1 hour runs later scripts on ${domain ?? "this site"} without showing them to you.`,
			],
		};
	return {
		small: [
			`Once allowed, agents can read pages, click, type, attach files, navigate and take screenshots on ${domain ?? "this site"} without asking again. Purchases and sign-ins happen as you.`,
			"Remove it any time in assist options.",
		],
	};
}
