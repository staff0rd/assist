import { describe, expect, it } from "vitest";
import { MAX_UPLOAD_BYTES } from "../../../extension/browserLink/types";
import { parseBrowserRequest } from "./parseBrowserRequest";

const doing = "Finding the cart";

describe("parseBrowserRequest console", () => {
	it("passes every filter through", () => {
		const request = {
			op: "console",
			url: "github.com",
			all: false,
			sinceMs: 60_000,
			grep: "boom",
			limit: 5,
			doing,
		};
		expect(parseBrowserRequest(request)).toEqual(request);
	});

	it("accepts a request with no filters", () => {
		expect(parseBrowserRequest({ op: "console", doing })).toMatchObject({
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
		expect(
			parseBrowserRequest({ op: "console", doing, ...fields }),
		).toBeUndefined();
	});
});

describe("parseBrowserRequest read", () => {
	it("passes --interactive through", () => {
		expect(
			parseBrowserRequest({
				op: "read",
				url: "amazon",
				interactive: true,
				doing,
			}),
		).toEqual({ op: "read", url: "amazon", interactive: true, doing });
	});

	it("passes the ref of an embedded page through", () => {
		expect(
			parseBrowserRequest({ op: "read", frame: "ref_k3fab_4", doing }),
		).toMatchObject({ op: "read", frame: "ref_k3fab_4" });
	});

	it.each(["", "iframe", 4])("rejects %j as a frame", (frame) => {
		expect(parseBrowserRequest({ op: "read", frame, doing })).toBeUndefined();
	});

	it("rejects a non-boolean interactive", () => {
		expect(parseBrowserRequest({ op: "read", interactive: "yes", doing })).toBe(
			undefined,
		);
	});
});

describe("parseBrowserRequest actions", () => {
	it("passes a click's ref through", () => {
		expect(parseBrowserRequest({ op: "click", ref: "ref_4", doing })).toEqual({
			op: "click",
			url: undefined,
			ref: "ref_4",
			doing,
		});
	});

	it("passes typed text and --submit through", () => {
		expect(
			parseBrowserRequest({
				op: "type",
				ref: "ref_2",
				text: "usb",
				submit: true,
				doing,
			}),
		).toEqual({
			op: "type",
			url: undefined,
			ref: "ref_2",
			text: "usb",
			submit: true,
			doing,
		});
	});

	it("accepts a ref from an embedded page", () => {
		expect(
			parseBrowserRequest({ op: "click", ref: "ref_k3fab_4", doing }),
		).toMatchObject({ ref: "ref_k3fab_4" });
	});

	it.each([
		{ op: "click", ref: "button" },
		{ op: "click" },
		{ op: "type", ref: "ref_2" },
		{ op: "type", ref: "ref_2", text: "x", submit: "yes" },
	])("rejects %o", (fields) => {
		expect(parseBrowserRequest({ ...fields, doing })).toBeUndefined();
	});

	it("normalises a navigate target", () => {
		expect(
			parseBrowserRequest({ op: "navigate", to: "amazon.com", doing }),
		).toEqual({
			op: "navigate",
			url: undefined,
			to: "https://amazon.com/",
			doing,
		});
	});

	it.each([{ to: "data:text/html,hi" }, { to: 3 }, {}])(
		"rejects navigate %o",
		(fields) => {
			expect(
				parseBrowserRequest({ op: "navigate", doing, ...fields }),
			).toBeUndefined();
		},
	);
});

describe("parseBrowserRequest signin-form", () => {
	it("passes the embedded page and named fields through, but never a value", () => {
		const request = {
			op: "signin-form",
			frame: "ref_3",
			usernameRef: "ref_4",
			passwordRef: "ref_5",
			codeRef: "ref_6",
			doing,
		};
		expect(parseBrowserRequest({ ...request, password: "x" })).toEqual(request);
	});

	it("rejects a ref that is not text", () => {
		const request = { op: "signin-form", frame: 3, doing };
		expect(parseBrowserRequest(request)).toBeUndefined();
	});
});

describe("parseBrowserRequest upload", () => {
	const file = { op: "upload", name: "a.pdf", mime: "", base64: "aGk=", doing };

	it("passes the file through with or without a ref", () => {
		expect(parseBrowserRequest(file)).toEqual(file);
		expect(parseBrowserRequest({ ...file, ref: "ref_2" })).toEqual({
			...file,
			ref: "ref_2",
		});
	});

	it.each([
		{ ref: "input" },
		{ name: "" },
		{ mime: undefined },
		{ base64: 7 },
		{ base64: "A".repeat(Math.ceil(MAX_UPLOAD_BYTES / 3) * 4 + 4) },
	])("rejects a bad field", (fields) => {
		expect(parseBrowserRequest({ ...file, ...fields })).toBeUndefined();
	});
});

describe("parseBrowserRequest find, screenshot and tabs", () => {
	it("needs a non-blank find query", () => {
		expect(parseBrowserRequest({ op: "find", query: "cart", doing })).toEqual({
			op: "find",
			query: "cart",
			doing,
		});
		expect(
			parseBrowserRequest({ op: "find", query: "  ", doing }),
		).toBeUndefined();
	});

	it("accepts a screenshot of the target tab", () => {
		expect(
			parseBrowserRequest({ op: "screenshot", url: "amazon", doing }),
		).toEqual({
			op: "screenshot",
			url: "amazon",
			doing,
		});
	});

	it.each([
		[{ action: "list" }, { op: "tabs", action: "list" }],
		[
			{ action: "open", to: "example.com" },
			{ op: "tabs", action: "open", to: "https://example.com/" },
		],
		[
			{
				action: "open-login",
				to: "example.com",
				login: { name: "admin", itemId: "it1" },
			},
			{
				op: "tabs",
				action: "open-login",
				to: "https://example.com/",
				login: { name: "admin", itemId: "it1" },
			},
		],
		[
			{ action: "focus", tabId: 4 },
			{ op: "tabs", action: "focus", tabId: 4 },
		],
		[
			{ action: "close", tabId: 4 },
			{ op: "tabs", action: "close", tabId: 4 },
		],
		[
			{ action: "remove-login", cookieStoreId: "firefox-container-6" },
			{
				op: "tabs",
				action: "remove-login",
				cookieStoreId: "firefox-container-6",
			},
		],
	])("parses tabs %j", (fields, expected) => {
		expect(parseBrowserRequest({ op: "tabs", ...fields, doing })).toMatchObject(
			expected,
		);
	});

	it.each([
		{ action: "open", to: "back" },
		{ action: "open", to: "file:///etc/passwd" },
		{ action: "open-login", to: "example.com" },
		{ action: "open-login", to: "example.com", login: { name: "admin" } },
		{ action: "close" },
		{ action: "remove-login" },
		{ action: "focus", tabId: -1 },
		{ action: "focus", tabId: "4" },
		{ action: "move", tabId: 4 },
	])("rejects tabs %j", (fields) => {
		expect(
			parseBrowserRequest({ op: "tabs", ...fields, doing }),
		).toBeUndefined();
	});
});

describe("parseBrowserRequest doing", () => {
	const described = [
		{ op: "read" },
		{ op: "find", query: "cart" },
		{ op: "snapshot" },
		{ op: "inspect", selector: "h1" },
		{ op: "click", ref: "ref_1" },
		{ op: "type", ref: "ref_1", text: "usb" },
		{ op: "upload", name: "a.txt", mime: "", base64: "aGk=" },
		{ op: "run", code: "return 1" },
		{ op: "navigate", to: "https://example.com/" },
		{ op: "screenshot" },
		{ op: "console" },
		{ op: "console", all: false },
		{ op: "tabs", action: "open", to: "https://example.com/" },
		{ op: "tabs", action: "focus", tabId: 4 },
	];

	it.each(described)("passes the trimmed description on $op", (fields) => {
		expect(
			parseBrowserRequest({ ...fields, doing: ` ${doing} ` }),
		).toMatchObject({ ...fields, doing });
	});

	it.each(described)("rejects $op with a missing or invalid one", (fields) => {
		expect(parseBrowserRequest(fields)).toBeUndefined();
		for (const invalid of ["", "  ", "x".repeat(61), 7])
			expect(
				parseBrowserRequest({ ...fields, doing: invalid }),
			).toBeUndefined();
	});

	it.each([
		{ op: "status" },
		{ op: "tabs", action: "list" },
		{ op: "tabs", action: "close", tabId: 4 },
		{ op: "console", all: true },
	])("needs none for %o", (fields) => {
		expect(parseBrowserRequest(fields)).toEqual(fields);
	});
});
