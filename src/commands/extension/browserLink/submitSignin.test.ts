// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://github.com/login"}
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { answerProbe } from "./answerProbe";
import { submitSignin } from "./submitSignin";
import type { ProbeRequest, SigninPage, SigninValues } from "./types";

vi.mock("./showMouseAt", () => ({ showMouseAt: vi.fn(async () => {}) }));

const values = { username: "sam@example.com", password: "hunter2-Sup3rSecret" };

const loginPage: SigninPage = {
	origin: "https://github.com",
	host: "github.com",
	fields: ["username", "password"],
};

const FORM = `<form>
	<input id="user" autocomplete="username">
	<input id="pass" type="password">
	<button>Sign in</button>
</form>`;

const input = (id: string) => document.getElementById(id) as HTMLInputElement;

function submit(given: SigninValues = values) {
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
	return { tab, outcome: submitSignin(api as never, 7, loginPage, given) };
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

describe("submitSignin", () => {
	beforeEach(() => {
		vi.useFakeTimers();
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
		await expect(outcome).resolves.toEqual({ outcome: "refused" });
		expect(listener).toHaveBeenCalledOnce();
		expect([input("user").value, input("pass").value]).toEqual(["", ""]);
	});

	it("empties a password field that the page only hides once signed in", async () => {
		const pass = input("pass");
		onSubmit(() => {
			(document.querySelector("form") as HTMLElement).style.display = "none";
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
		await expect(outcome).resolves.toEqual({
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
				document.body.innerHTML = "";
			});
		const { outcome } = submit();
		await vi.advanceTimersByTimeAsync(10_000);
		await expect(outcome).resolves.toEqual({ outcome: "signed-in" });
		expect(pressed).toEqual(["go"]);
	});
});
