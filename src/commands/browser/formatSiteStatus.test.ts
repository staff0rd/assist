import { describe, expect, it } from "vitest";
import { formatSiteStatus } from "./formatSiteStatus";

describe("formatSiteStatus", () => {
	it("reports the content script on a site assist may act on", () => {
		expect(
			formatSiteStatus({ contentScript: true, siteAccess: "granted" }),
		).toBe("site access: granted\ncontent script: running");
	});

	it("reports missing site access without a content script line", () => {
		expect(
			formatSiteStatus({ contentScript: false, siteAccess: "not granted" }),
		).toBe(
			"site access: not granted (the first command that acts on the tab asks for it)",
		);
	});

	it("names the login a tab was opened as", () => {
		expect(
			formatSiteStatus({
				contentScript: true,
				siteAccess: "granted",
				login: { name: "admin", itemId: "it1" },
			}),
		).toBe("login: admin\nsite access: granted\ncontent script: running");
	});

	it("says when the session has no window yet, instead of blaming the content script", () => {
		expect(formatSiteStatus({ contentScript: false, noWindow: true })).toBe(
			"window: none open for this session; `assist browser tabs --open <url>` opens one",
		);
	});

	it("reports only the content script for an extension that omits site access", () => {
		expect(formatSiteStatus({ contentScript: false })).toBe(
			"content script: not running (reload the tab, or update the extension)",
		);
	});
});
