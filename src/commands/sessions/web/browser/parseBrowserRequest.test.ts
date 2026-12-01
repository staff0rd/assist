import { describe, expect, it } from "vitest";
import { parseBrowserRequest } from "./parseBrowserRequest";

describe("parseBrowserRequest console", () => {
	it("passes every filter through", () => {
		const request = {
			op: "console",
			url: "github.com",
			all: false,
			sinceMs: 60_000,
			grep: "boom",
			limit: 5,
		};
		expect(parseBrowserRequest(request)).toEqual(request);
	});

	it("accepts a request with no filters", () => {
		expect(parseBrowserRequest({ op: "console" })).toMatchObject({
			op: "console",
		});
	});

	it.each([
		{ all: "yes" },
		{ sinceMs: 0 },
		{ sinceMs: "1h" },
		{ grep: 3 },
		{ limit: 0 },
		{ limit: 1.5 },
		{ url: 7 },
	])("rejects %o", (fields) => {
		expect(parseBrowserRequest({ op: "console", ...fields })).toBeUndefined();
	});
});

describe("parseBrowserRequest read", () => {
	it("passes --interactive through", () => {
		expect(
			parseBrowserRequest({ op: "read", url: "amazon", interactive: true }),
		).toEqual({ op: "read", url: "amazon", interactive: true });
	});

	it("rejects a non-boolean interactive", () => {
		expect(parseBrowserRequest({ op: "read", interactive: "yes" })).toBe(
			undefined,
		);
	});
});

describe("parseBrowserRequest actions", () => {
	it("passes a click's ref through", () => {
		expect(parseBrowserRequest({ op: "click", ref: "ref_4" })).toEqual({
			op: "click",
			url: undefined,
			ref: "ref_4",
		});
	});

	it("passes typed text and --submit through", () => {
		expect(
			parseBrowserRequest({
				op: "type",
				ref: "ref_2",
				text: "usb",
				submit: true,
			}),
		).toEqual({
			op: "type",
			url: undefined,
			ref: "ref_2",
			text: "usb",
			submit: true,
		});
	});

	it.each([
		{ op: "click", ref: "button" },
		{ op: "click" },
		{ op: "type", ref: "ref_2" },
		{ op: "type", ref: "ref_2", text: "x", submit: "yes" },
	])("rejects %o", (fields) => {
		expect(parseBrowserRequest(fields)).toBeUndefined();
	});

	it("normalises a navigate target", () => {
		expect(parseBrowserRequest({ op: "navigate", to: "amazon.com" })).toEqual({
			op: "navigate",
			url: undefined,
			to: "https://amazon.com/",
		});
	});

	it.each([{ to: "data:text/html,hi" }, { to: 3 }, {}])(
		"rejects navigate %o",
		(fields) => {
			expect(
				parseBrowserRequest({ op: "navigate", ...fields }),
			).toBeUndefined();
		},
	);
});
