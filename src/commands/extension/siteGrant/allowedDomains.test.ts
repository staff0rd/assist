import { describe, expect, it } from "vitest";
import { allowedDomains } from "./allowedDomains";

describe("allowedDomains", () => {
	it.each(["<all_urls>", "https://*/*"])(
		"allows every recorded site, and only those, while %s covers them",
		(everySite) => {
			expect(
				allowedDomains(["https://*.ebay.com/*", everySite], ["amazon.com"]),
			).toEqual(["amazon.com"]);
		},
	);

	it("leaves out recorded sites Firefox no longer reaches", () => {
		expect(
			allowedDomains(
				["https://*.ebay.com/*"],
				["ebay.com", "pages.ebay.com", "notebay.com", "amazon.com"],
			),
		).toEqual(["ebay.com", "pages.ebay.com"]);
	});

	it("allows nothing from Firefox access alone", () => {
		expect(allowedDomains(["<all_urls>", "https://*.ebay.com/*"], [])).toEqual(
			[],
		);
	});
});
