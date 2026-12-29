// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://github.com/login"}
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { answerProbe } from "./answerProbe";
import { submitSignin } from "./submitSignin";
import { signinFormState } from "./signinFormState";
import type {
	ProbeRequest,
	SigninField,
	SigninPage,
	SigninValues,
} from "./types";

vi.mock("./showMouseAt", () => ({ showMouseAt: vi.fn(async () => {}) }));

const values = { username: "sam@example.com", password: "hunter2-Sup3rSecret" };

const loginPage: SigninPage = {
	origin: "https://github.com",
	host: "github.com",
	fields: ["username", "password"],
	midway: true,
};

const FORM = `<form>
	<input id="user" autocomplete="username">
	<input id="pass" type="password">
	<button>Sign in</button>
</form>`;

const input = (id: string) => document.getElementById(id) as HTMLInputElement;

function submit(
	given: SigninValues = values,
	fields: SigninField[] = loginPage.fields,
) {
	const tab = { id: 7, active: true, url: "https://github.com/login" };
	const api = {
		runtime: { getManifest: () => ({ version: "1" }), getURL: () => "" },
		tabs: {
			query: async () => [tab],
			sendMessage: (_tab: number, message: unknown) =>
				answerProbe(message as ProbeRequest),
		},
		permissions: {
			contains: async () => true,
			getAll: async () => ({ origins: ["<all_urls>"] }),
		},
		storage: {
			local: {
				get: async () => ({ siteGrants: {} }),
				set: async () => undefined,
			},
		},
		scripting: { executeScript: async () => [] },
	};
	vi.stubGlobal("browser", api);
	const held = { values: { ...given }, usernameBoxes: [] };
	const page = { ...loginPage, fields };
	return {
		tab,
		held,
		outcome: submitSignin(api as never, { tabId: 7 }, page, held),
	};
}

/** What the site does when its form is submitted. */
function onSubmit(respond: () => void) {
	const listener = vi.fn((event: Event) => {
		event.preventDefault();
		respond();
	});
	document.querySelector("form")?.addEventListener("submit", listener);
	return listener;
}

/** Shows the site's next page, at `path`. */
function goTo(path: string, html: string) {
	history.replaceState(null, "", path);
	document.body.innerHTML = html;
}

describe("submitSignin", () => {
	beforeEach(() => {
		vi.useFakeTimers();
		history.replaceState(null, "", "/login");
		signinFormState.filled.clear();
		document.body.innerHTML = FORM;
	});
	afterEach(() => {
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	it("empties the fields when the site keeps showing its form", async () => {
		const listener = onSubmit(() => {});
		const { outcome } = submit();
		await vi.advanceTimersByTimeAsync(30_000);
		await expect(outcome).resolves.toMatchObject({
			outcome: "refused",
			fields: ["username", "password"],
			sent: ["username", "password"],
		});
		expect(listener).toHaveBeenCalledOnce();
		expect([input("user").value, input("pass").value]).toEqual(["", ""]);
	});

	it("empties a password field that the page only hides once signed in", async () => {
		const pass = input("pass");
		onSubmit(() => {
			(document.querySelector("form") as HTMLElement).style.display = "none";
			history.replaceState(null, "", "/");
		});
		const { outcome } = submit();
		await vi.advanceTimersByTimeAsync(10_000);
		await expect(outcome).resolves.toEqual({ outcome: "signed-in" });
		expect(pass.value).toBe("");
	});

	it("says what the site asks for next", async () => {
		onSubmit(() => {
			document.body.innerHTML = `<input autocomplete="one-time-code">`;
		});
		const { outcome } = submit();
		await vi.advanceTimersByTimeAsync(10_000);
		await expect(outcome).resolves.toMatchObject({
			outcome: "next",
			fields: ["code"],
		});
	});

	it("says where the tab went when assist may not look there", async () => {
		const { tab, outcome } = submit();
		onSubmit(() => {
			tab.url = "https://sso.example/login";
		});
		await vi.advanceTimersByTimeAsync(10_000);
		await expect(outcome).resolves.toEqual({
			outcome: "moved",
			to: "sso.example",
		});
	});

	it("submits nothing and empties the fields when the site's button stays disabled", async () => {
		(document.querySelector("button") as HTMLButtonElement).disabled = true;
		const listener = onSubmit(() => {});
		const failed = expect(submit().outcome).rejects.toThrow("stayed disabled");
		await vi.advanceTimersByTimeAsync(10_000);
		await failed;
		expect(listener).not.toHaveBeenCalled();
		expect(input("pass").value).toBe("");
	});

	it("presses the sign-in button beside fields that are in no form", async () => {
		document.body.innerHTML = `<div>
			<div><input id="user" autocomplete="username"><button id="other">Clear</button></div>
			<div><input id="pass" type="password"><button id="show">Show</button></div>
			<button id="go">Log in</button></div>`;
		const pressed: string[] = [];
		for (const button of document.querySelectorAll("button"))
			button.addEventListener("click", () => {
				pressed.push(button.id);
				goTo("/", "");
			});
		const { outcome } = submit();
		await vi.advanceTimersByTimeAsync(10_000);
		await expect(outcome).resolves.toEqual({ outcome: "signed-in" });
		expect(pressed).toEqual(["go"]);
	});

	it("does not say it worked when the page is stuck on a step assist does not know", async () => {
		onSubmit(() => goTo("/login/approve", "<p>Approve it on your phone</p>"));
		const { outcome } = submit();
		await vi.advanceTimersByTimeAsync(30_000);
		await expect(outcome).resolves.toEqual({ outcome: "unclear" });
	});

	it("waits for a page that disables its fields while it signs in", async () => {
		history.replaceState(null, "", "/");
		onSubmit(() => {
			for (const field of document.querySelectorAll("input"))
				field.disabled = true;
			setTimeout(() => {
				document.body.innerHTML = `<input autocomplete="one-time-code">`;
			}, 6_000);
		});
		const { outcome } = submit();
		await vi.advanceTimersByTimeAsync(20_000);
		await expect(outcome).resolves.toMatchObject({
			outcome: "next",
			fields: ["code"],
		});
	});

	it("fills a code it already has on the next page, and uses it once", async () => {
		const codes: string[] = [];
		onSubmit(() => {
			goTo(
				"/login/code",
				`<form><input id="otp" autocomplete="one-time-code"><button>Verify</button></form>`,
			);
			onSubmit(() => {
				codes.push(input("otp").value);
				goTo("/", "<h1>Dashboard</h1>");
			});
		});
		const { outcome, held } = submit({ ...values, code: "492817" });
		await vi.advanceTimersByTimeAsync(20_000);
		await expect(outcome).resolves.toEqual({ outcome: "signed-in" });
		expect(codes).toEqual(["492817"]);
		expect(held.values.code).toBeUndefined();
	});

	it("does not carry the password to a page on another site", async () => {
		document.body.innerHTML = `<form><input id="user" autocomplete="username"><button>Next</button></form>`;
		const elsewhere = { ...location, origin: "https://sso.example" };
		onSubmit(() => {
			document.body.innerHTML = `<form><input id="pass" type="password"></form>`;
			vi.stubGlobal("location", {
				...elsewhere,
				hostname: "sso.example",
				pathname: "/",
				hash: "",
			});
		});
		const { outcome } = submit(values, ["username"]);
		await vi.advanceTimersByTimeAsync(20_000);
		await expect(outcome).resolves.toMatchObject({
			outcome: "next",
			fields: ["password"],
			page: { host: "sso.example" },
		});
		expect(input("pass").value).toBe("");
	});

	it("puts a hidden password back for a page that sends it again with the code", async () => {
		const sent = vi.fn();
		document.body.innerHTML = `<form>
			<div id="login"><input id="user" autocomplete="username"><input id="pass" type="password"></div>
			<div id="second" hidden><input id="otp" autocomplete="one-time-code"></div>
			<button>Go</button></form>`;
		onSubmit(() => {
			sent(input("pass").value, input("otp").value);
			if (input("otp").value) return goTo("/", "");
			(document.getElementById("login") as HTMLElement).hidden = true;
			(document.getElementById("second") as HTMLElement).hidden = false;
		});
		const first = submit();
		await vi.advanceTimersByTimeAsync(10_000);
		await expect(first.outcome).resolves.toMatchObject({ outcome: "next" });
		expect(input("pass").value).toBe("");
		const second = submit({ ...values, code: "492817" }, ["code"]);
		await vi.advanceTimersByTimeAsync(10_000);
		await expect(second.outcome).resolves.toEqual({ outcome: "signed-in" });
		expect(sent.mock.calls).toEqual([
			[values.password, ""],
			[values.password, "492817"],
		]);
	});
});
