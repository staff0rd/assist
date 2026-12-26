import { describe, expect, it } from "vitest";
import { hostMatches, siteName } from "./matchLoginItems";
import { pickLoginItem } from "./pickLoginItem";

const au = {
	id: "au1",
	title: "JB Hi-Fi",
	vault: "Private",
	urls: ["https://www.jbhifi.com.au/account/login"],
};
const nz = {
	id: "nz1",
	title: "JB Hi-Fi NZ",
	vault: "Private",
	urls: ["jbhifi.co.nz"],
};
const paypal = {
	id: "pp1",
	title: "PayPal",
	vault: "Shared",
	urls: ["https://paypal.com"],
};

describe("hostMatches", () => {
	it.each([
		["www.jbhifi.com.au", "https://jbhifi.com.au", true],
		["jbhifi.com.au", "https://www.jbhifi.com.au/login", true],
		["checkout.jbhifi.com.au", "jbhifi.com.au", true],
		["JBHIFI.com.au", "jbhifi.com.au", true],
		["www.jbhifi.co.nz", "https://jbhifi.com.au", false],
		["notjbhifi.com.au", "jbhifi.com.au", false],
		["jbhifi.com.au.evil.example", "jbhifi.com.au", false],
		["jbhifi.com.au", "https://checkout.jbhifi.com.au", false],
		["localhost", "localhost", false],
		["jbhifi.com.au", "not a url", false],
	])("%s against %s is %s", (tab, href, expected) => {
		expect(hostMatches(tab, href)).toBe(expected);
	});
});

describe("siteName", () => {
	it.each([
		["www.jbhifi.com.au", "jbhifi"],
		["www.paypal.com", "paypal"],
		["accounts.google.com", "google"],
	])("%s is %s", (host, name) => {
		expect(siteName(host)).toBe(name);
	});
});

describe("pickLoginItem", () => {
	it("uses the Australian item on the Australian site and the NZ one on the NZ site", () => {
		expect(pickLoginItem([nz, au, paypal], "www.jbhifi.com.au").id).toBe("au1");
		expect(pickLoginItem([au, nz, paypal], "www.jbhifi.co.nz").id).toBe("nz1");
	});

	it("refuses several matches, listing their titles and vaults", () => {
		const work = { ...au, id: "au2", vault: "Work" };
		expect(() => pickLoginItem([au, work], "www.jbhifi.com.au")).toThrow(
			/2 1Password Login items .*--item[\s\S]*JB Hi-Fi \(vault Private, id au1\)[\s\S]*JB Hi-Fi \(vault Work, id au2\)/,
		);
	});

	it("prefers the tab's login among several matches, but not on another site", () => {
		const work = { ...au, id: "au2", vault: "Work" };
		expect(pickLoginItem([au, work], "www.jbhifi.com.au", "au2").id).toBe(
			"au2",
		);
		expect(pickLoginItem([au, work, paypal], "paypal.com", "au2").id).toBe(
			"pp1",
		);
	});

	it("refuses no match, listing items that may be it", () => {
		const error = () => pickLoginItem([nz, paypal], "www.jbhifi.com.au");
		expect(error).toThrow(
			/no 1Password Login item has a website on www\.jbhifi\.com\.au/,
		);
		expect(error).toThrow(/JB Hi-Fi NZ \(vault Private, id nz1\)/);
		expect(error).not.toThrow(/PayPal/);
	});

	it("refuses no match without candidates when nothing is near", () => {
		expect(() => pickLoginItem([paypal], "example.org")).toThrow(
			/no 1Password Login item has a website on example\.org; add/,
		);
	});
});
