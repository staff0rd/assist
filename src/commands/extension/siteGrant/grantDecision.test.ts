import { describe, expect, it } from "vitest";
import { grantDecision } from "./grantDecision";

describe("grantDecision", () => {
	it("needs no grant on an assist host", () => {
		expect(grantDecision("https://github.com/a/b", [])).toEqual({
			kind: "assist",
		});
		expect(grantDecision("http://localhost:3000/", [])).toEqual({
			kind: "assist",
		});
	});

	it("asks for the site's domain without www when it is not granted", () => {
		expect(
			grantDecision("https://www.amazon.com/dp/1", ["https://*.ebay.com/*"]),
		).toEqual({ kind: "ask", domain: "amazon.com" });
	});

	it("accepts the domain and its subdomains once granted", () => {
		const origins = ["http://*/*", "https://*.amazon.com/*"];
		expect(grantDecision("https://www.amazon.com/", origins)).toEqual({
			kind: "granted",
			domain: "amazon.com",
		});
		expect(grantDecision("https://smile.amazon.com/", origins)).toMatchObject({
			kind: "granted",
		});
		expect(grantDecision("https://notamazon.com/", origins)).toMatchObject({
			kind: "ask",
		});
	});

	it("still asks per site when only the screenshots or all-sites permission is held", () => {
		expect(
			grantDecision("https://www.amazon.com/", ["<all_urls>", "https://*/*"]),
		).toEqual({ kind: "ask", domain: "amazon.com" });
	});

	it("refuses pages that are not http or https", () => {
		expect(grantDecision("about:addons", [])).toEqual({ kind: "unsupported" });
		expect(grantDecision(undefined, [])).toEqual({ kind: "unsupported" });
	});
});
