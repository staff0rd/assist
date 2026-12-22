import { describe, expect, it } from "vitest";
import { allowedDomains } from "./allowedDomains";

describe("allowedDomains", () => {
	it.each(["<all_urls>", "https://*/*"])(
		"adds recorded sites only while %s covers them",
		(everySite) => {
			const site = "https://*.ebay.com/*";
			expect(allowedDomains([site], ["amazon.com"])).toEqual(["ebay.com"]);
			expect(
				allowedDomains([site, everySite], ["amazon.com", "ebay.com"]),
			).toEqual(["ebay.com", "amazon.com"]);
		},
	);

	it("allows nothing from the screenshots permission alone", () => {
		expect(allowedDomains(["<all_urls>", "http://*/*"], [])).toEqual([]);
	});
});
