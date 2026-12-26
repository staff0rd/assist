// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createRefMap } from "./createRefMap";
import { fillSignin } from "./fillSignin";
import { findSigninFields } from "./findSigninFields";

vi.mock("./showMouseAt", () => ({ showMouseAt: vi.fn(async () => {}) }));

const SECRET = "hunter2-Sup3rSecret";
const host = location.hostname;

const CODE = "492817";

const ids = () => {
	const { username, password, code } = findSigninFields();
	return { username: username?.id, password: password?.id, code: code?.id };
};

describe("findSigninFields", () => {
	beforeEach(() => {
		document.body.innerHTML = "";
	});

	it("finds the username and password of a sign-in form, not the search box", () => {
		document.body.innerHTML = `
			<input id="search" type="search" name="q">
			<form>
				<input id="email" type="email" name="email">
				<input id="password" type="password">
			</form>`;
		expect(ids()).toEqual({
			username: "email",
			password: "password",
			code: undefined,
		});
	});

	it("takes the plain text input before the password when nothing hints", () => {
		document.body.innerHTML = `
			<form><input id="first" type="text"><input id="who" type="text"><input id="password" type="password"></form>`;
		expect(ids()).toEqual({
			username: "who",
			password: "password",
			code: undefined,
		});
	});

	it("skips hidden and disabled inputs", () => {
		document.body.innerHTML = `
			<div style="display:none"><input id="hidden-user" name="username"></div>
			<input id="off" name="username" disabled>
			<input id="hidden-pass" type="password" hidden>
			<input id="user" autocomplete="username">`;
		expect(ids()).toEqual({
			username: "user",
			password: undefined,
			code: undefined,
		});
	});

	it("finds a lone password field on a two-step form", () => {
		document.body.innerHTML = `<input id="password" type="password">`;
		expect(ids()).toEqual({
			username: undefined,
			password: "password",
			code: undefined,
		});
	});

	it("finds a code field marked as a one-time code, even a masked one, and not as the password", () => {
		document.body.innerHTML = `<input id="otp" type="password" autocomplete="one-time-code">`;
		expect(ids()).toEqual({
			username: undefined,
			password: undefined,
			code: "otp",
		});
	});

	it("finds a code field by its hints, not a postcode or the username", () => {
		document.body.innerHTML = `
			<input id="postcode" name="postcode">
			<input id="email" type="email" name="email">
			<input id="mfa" type="tel" name="verificationCode" inputmode="numeric">`;
		expect(ids()).toEqual({
			username: "email",
			password: undefined,
			code: "mfa",
		});
	});

	it("finds no code field on a plain sign-in form", () => {
		document.body.innerHTML = `
			<form><input id="email" type="email"><input id="password" type="password"></form>
			<input id="promo" name="promoCode">`;
		expect(ids()).toEqual({
			username: "email",
			password: "password",
			code: undefined,
		});
	});

	it("does not take an unhinted text box as the username without a password", () => {
		document.body.innerHTML = `<input id="postcode" name="postcode"><input id="note">`;
		expect(ids()).toEqual({
			username: undefined,
			password: undefined,
			code: undefined,
		});
	});
});

describe("fillSignin", () => {
	beforeEach(() => {
		document.body.innerHTML = `
			<form><input id="email" type="email"><input id="password" type="password"></form>`;
	});

	const value = (id: string) =>
		(document.getElementById(id) as HTMLInputElement).value;

	it("fills both fields and reports them", async () => {
		const input = vi.fn();
		document.getElementById("password")?.addEventListener("input", input);
		await expect(
			fillSignin({
				op: "signin",
				host,
				username: "me@example.com",
				password: SECRET,
			}),
		).resolves.toEqual({ host, filled: ["username", "password"] });
		expect(value("email")).toBe("me@example.com");
		expect(value("password")).toBe(SECRET);
		expect(input).toHaveBeenCalled();
	});

	it("fills only the field the page shows", async () => {
		document.body.innerHTML = `<input id="password" type="password">`;
		await expect(
			fillSignin({
				op: "signin",
				host,
				username: "me@example.com",
				password: SECRET,
			}),
		).resolves.toEqual({ host, filled: ["password"] });
	});

	it("signs in over two steps, filling the field each page shows", async () => {
		const request = {
			op: "signin" as const,
			host,
			username: "me@example.com",
			password: SECRET,
		};
		document.body.innerHTML = `<input id="email" type="email">`;
		await expect(fillSignin(request)).resolves.toEqual({
			host,
			filled: ["username"],
		});
		expect(value("email")).toBe("me@example.com");
		document.body.innerHTML = `<input id="password" type="password">`;
		await expect(fillSignin(request)).resolves.toEqual({
			host,
			filled: ["password"],
		});
		expect(value("password")).toBe(SECRET);
	});

	it("without a host, names the page's host and fills nothing", async () => {
		await expect(fillSignin({ op: "signin" })).resolves.toEqual({
			host,
			filled: [],
		});
		expect(value("email")).toBe("");
	});

	it("fills the fields named by ref instead of the ones detected", async () => {
		document.body.innerHTML = `
			<input id="member" name="membership">
			<input id="pin" type="text" name="pin">`;
		const refs = createRefMap();
		const ref = (id: string) =>
			refs.refFor(document.getElementById(id) as Element);
		await expect(
			fillSignin(
				{
					op: "signin",
					host,
					usernameRef: ref("member"),
					passwordRef: ref("pin"),
					username: "12345",
					password: SECRET,
				},
				refs,
			),
		).resolves.toEqual({ host, filled: ["username", "password"] });
		expect(value("member")).toBe("12345");
		expect(value("pin")).toBe(SECRET);
	});

	it("overrides only the field named, still detecting the other", async () => {
		document.body.innerHTML = `
			<form><input id="email" type="email"><input id="real" type="password"></form>
			<input id="decoy" type="password">`;
		const refs = createRefMap();
		const passwordRef = refs.refFor(
			document.getElementById("decoy") as Element,
		);
		await expect(
			fillSignin(
				{
					op: "signin",
					host,
					passwordRef,
					username: "me@example.com",
					password: SECRET,
				},
				refs,
			),
		).resolves.toEqual({ host, filled: ["username", "password"] });
		expect(value("decoy")).toBe(SECRET);
		expect(value("real")).toBe("");
		expect(value("email")).toBe("me@example.com");
	});

	it("refuses a ref that is not a text field without naming the values", async () => {
		document.body.innerHTML = `<button id="go">Go</button>`;
		const refs = createRefMap();
		const passwordRef = refs.refFor(document.getElementById("go") as Element);
		const fill = fillSignin(
			{ op: "signin", host, passwordRef, password: SECRET },
			refs,
		);
		await expect(fill).rejects.toThrow(`${passwordRef} is not a text field`);
		await expect(fill).rejects.not.toThrow(SECRET);
	});

	it("refuses a page on another host without filling or naming the values", async () => {
		const fill = fillSignin({
			op: "signin",
			host: "jbhifi.co.nz",
			password: SECRET,
		});
		await expect(fill).rejects.toThrow(/not jbhifi\.co\.nz/);
		await expect(fill).rejects.not.toThrow(SECRET);
		expect(value("password")).toBe("");
	});

	it("fills the one-time code on a code page", async () => {
		document.body.innerHTML = `<input id="otp" autocomplete="one-time-code">`;
		await expect(
			fillSignin({
				op: "signin",
				host,
				username: "me@example.com",
				password: SECRET,
				code: CODE,
			}),
		).resolves.toEqual({ host, filled: ["code"] });
		expect(value("otp")).toBe(CODE);
	});

	it("fills the code into the field named by --code-ref", async () => {
		document.body.innerHTML = `<input id="otp" autocomplete="one-time-code"><input id="pin" name="pin">`;
		const refs = createRefMap();
		const codeRef = refs.refFor(document.getElementById("pin") as Element);
		await expect(
			fillSignin({ op: "signin", host, codeRef, code: CODE }, refs),
		).resolves.toEqual({ host, filled: ["code"] });
		expect(value("pin")).toBe(CODE);
		expect(value("otp")).toBe("");
	});

	it("says when the item has no one-time password for the code field shown", async () => {
		document.body.innerHTML = `<input id="otp" autocomplete="one-time-code">`;
		await expect(
			fillSignin({
				op: "signin",
				host,
				username: "me@example.com",
				password: SECRET,
			}),
		).rejects.toThrow(
			"the 1Password item has no one-time password to fill the field shown",
		);
		expect(value("otp")).toBe("");
	});

	it("says when the page has no sign-in field", async () => {
		document.body.innerHTML = "<p>Hello</p>";
		await expect(
			fillSignin({ op: "signin", host, password: SECRET }),
		).rejects.toThrow(
			/no visible username, email, password or one-time code field/,
		);
	});
});
