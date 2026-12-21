// @vitest-environment jsdom
import { act, fireEvent } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { assistSendButton } from "../sendToAssist/assistSendButton";
import { attachGmailMessageButtons } from "./attachGmailMessageButtons";

const THREAD = `<div role="main"><div class="ha"><h2 class="hP">Change request</h2></div><div class="adn" data-message-id="#msg-f:1" data-legacy-message-id="a1"><span class="g3">Mon</span></div><div class="kv"><span class="g3">Tue</span></div><div class="adn" data-message-id="#msg-f:2" data-legacy-message-id="a2"><span class="g3">Wed</span></div></div>`;

function buttons(): HTMLButtonElement[] {
	return Array.from(document.querySelectorAll("[data-assist-send]"));
}

function popover(): ShadowRoot | null | undefined {
	return document.querySelector("[data-assist-popover]")?.shadowRoot;
}

function popoverButton(name: string): HTMLButtonElement | undefined {
	return Array.from(
		popover()?.querySelectorAll<HTMLButtonElement>("button") ?? [],
	).find((button) => button.textContent === name);
}

function toast(): HTMLElement | null {
	return document.querySelector("[data-assist-toast]");
}

const PERMALINK =
	"https://mail.google.com/mail/u/0/#search/rfc822msgid%3A%3Cfirst%40example.com%3E";

function stubGmail(source: Promise<unknown>) {
	const sendMessage = vi.fn().mockResolvedValue({ ok: true, clones: ["repo"] });
	vi.stubGlobal("browser", { runtime: { sendMessage } });
	vi.stubGlobal("fetch", vi.fn().mockReturnValue(source));
	const writeText = vi.fn().mockResolvedValue(undefined);
	Object.assign(navigator, { clipboard: { writeText } });
	return { sendMessage, writeText };
}

function deferredSource() {
	let resolve: (text: string) => void = () => {};
	const source = new Promise<unknown>((done) => {
		resolve = (text) => done({ ok: true, text: async () => text });
	});
	return { source, resolve };
}

afterEach(() => {
	document.querySelector("[data-assist-popover]")?.remove();
	document.querySelectorAll("[data-assist-toast]").forEach((t) => t.remove());
	document.body.innerHTML = "";
	vi.unstubAllGlobals();
});

describe("attachGmailMessageButtons", () => {
	it("puts an assist button before each expanded message's date", () => {
		document.body.innerHTML = THREAD;
		attachGmailMessageButtons();
		attachGmailMessageButtons();
		expect(
			buttons().map((button) => button.nextElementSibling?.textContent),
		).toEqual(["Mon", "Wed"]);
	});

	it("sends the permalink of the message whose button was pressed", async () => {
		const sendMessage = vi
			.fn()
			.mockResolvedValueOnce({ ok: true, clones: ["repo"] })
			.mockResolvedValue({ ok: true, message: "started" });
		vi.stubGlobal("browser", { runtime: { sendMessage } });
		const pageFetch = vi.fn().mockResolvedValue({
			ok: true,
			text: async () => "Message-ID: <first@example.com>\r\n\r\nbody",
		});
		vi.stubGlobal("fetch", pageFetch);
		document.body.innerHTML = THREAD;
		attachGmailMessageButtons();
		await act(async () => buttons()[0].click());
		const select = popover()?.querySelector("select") as HTMLSelectElement;
		await vi.waitFor(() => expect(select.options).toHaveLength(2));
		await act(async () =>
			fireEvent.change(select, { target: { value: "repo" } }),
		);
		const prompt = Array.from(popover()?.querySelectorAll("button") ?? []).find(
			(button) => button.textContent === "Prompt",
		);
		await act(async () => prompt?.click());
		await vi.waitFor(() =>
			expect(sendMessage).toHaveBeenLastCalledWith(
				expect.objectContaining({
					url: "https://mail.google.com/mail/u/0/#search/rfc822msgid%3A%3Cfirst%40example.com%3E",
					repo: "repo",
				}),
			),
		);
		expect(pageFetch.mock.calls[0][0]).toContain("permmsgid=msg-f%3A1");
	});

	it("leaves pages without an open message alone", () => {
		document.body.innerHTML = '<div role="main"></div>';
		attachGmailMessageButtons();
		expect(buttons()).toHaveLength(0);
	});

	it("opens the send popover with a repo picker", async () => {
		vi.stubGlobal("browser", {
			runtime: {
				sendMessage: vi.fn().mockResolvedValue({ ok: true, clones: ["repo"] }),
			},
		});
		document.body.innerHTML = THREAD;
		attachGmailMessageButtons();
		await act(async () => buttons()[0].click());
		const labels = Array.from(popover()?.querySelectorAll("button") ?? []).map(
			(button) => button.textContent,
		);
		expect(labels).toEqual(["Prompt", "Draft", "Bug", "Copy link"]);
		expect(
			Array.from(popover()?.querySelectorAll("option") ?? []).map(
				(option) => option.value,
			),
		).toEqual(["", "repo"]);
	});

	it("copies the permalink without a repo, disabling the buttons meanwhile", async () => {
		const { source, resolve } = deferredSource();
		const { sendMessage, writeText } = stubGmail(source);
		document.body.innerHTML = THREAD;
		attachGmailMessageButtons();
		await act(async () => buttons()[0].click());
		await act(async () => popoverButton("Copy link")?.click());
		expect(popoverButton("Copying…")?.disabled).toBe(true);
		expect(popoverButton("Prompt")?.disabled).toBe(true);
		expect(popover()?.textContent).toContain("Finding the Message-ID…");
		await act(async () =>
			resolve("Message-ID: <first@example.com>\r\n\r\nbody"),
		);
		await vi.waitFor(() => expect(writeText).toHaveBeenCalledWith(PERMALINK));
		await vi.waitFor(() => expect(popover()).toBeFalsy());
		expect(toast()?.textContent).toBe("Copied link to this email");
		expect(sendMessage).not.toHaveBeenCalledWith(
			expect.objectContaining({ url: expect.anything() }),
		);
	});

	it("shows an error toast and sends nothing when the Message-ID can't be found", async () => {
		const { sendMessage, writeText } = stubGmail(
			Promise.resolve({ ok: true, text: async () => "no headers" }),
		);
		document.body.innerHTML = THREAD;
		attachGmailMessageButtons();
		await act(async () => buttons()[0].click());
		await act(async () => popoverButton("Copy link")?.click());
		await vi.waitFor(() =>
			expect(toast()?.textContent).toBe(
				"Couldn't resolve this message's Message-ID",
			),
		);
		expect(writeText).not.toHaveBeenCalled();
		expect(popoverButton("Copy link")?.disabled).toBe(false);
		expect(sendMessage).not.toHaveBeenCalledWith(
			expect.objectContaining({ url: expect.anything() }),
		);
	});

	it("shows an error toast and keeps the popover open when the clipboard write is refused", async () => {
		const { sendMessage, writeText } = stubGmail(
			Promise.resolve({
				ok: true,
				text: async () => "Message-ID: <first@example.com>\r\n\r\nbody",
			}),
		);
		writeText.mockRejectedValue(new Error("Clipboard write was blocked"));
		document.body.innerHTML = THREAD;
		attachGmailMessageButtons();
		await act(async () => buttons()[0].click());
		await act(async () => popoverButton("Copy link")?.click());
		await vi.waitFor(() =>
			expect(toast()?.textContent).toBe("Clipboard write was blocked"),
		);
		expect(popoverButton("Copy link")?.disabled).toBe(false);
		expect(sendMessage).not.toHaveBeenCalledWith(
			expect.objectContaining({ url: expect.anything() }),
		);
	});

	it("copies the permalink on Ctrl+C in the empty instructions field", async () => {
		const { writeText } = stubGmail(
			Promise.resolve({
				ok: true,
				text: async () => "Message-ID: <first@example.com>\r\n\r\nbody",
			}),
		);
		document.body.innerHTML = THREAD;
		attachGmailMessageButtons();
		await act(async () => buttons()[0].click());
		expect(popover()?.textContent).toContain(
			"Ctrl+C with no instructions copies the link",
		);
		const field = popover()?.querySelector("textarea") as HTMLTextAreaElement;
		await act(async () => {
			fireEvent.keyDown(field, { key: "c", ctrlKey: true });
		});
		await vi.waitFor(() => expect(writeText).toHaveBeenCalledWith(PERMALINK));
	});

	it("leaves Ctrl+C alone once instructions are typed", async () => {
		const { writeText } = stubGmail(new Promise(() => {}));
		document.body.innerHTML = THREAD;
		attachGmailMessageButtons();
		await act(async () => buttons()[0].click());
		const field = popover()?.querySelector("textarea") as HTMLTextAreaElement;
		await act(async () => {
			fireEvent.change(field, { target: { value: "look" } });
		});
		const notPrevented = fireEvent.keyDown(field, { key: "c", ctrlKey: true });
		expect(notPrevented).toBe(true);
		expect(popoverButton("Copy link")?.disabled).toBe(false);
		expect(fetch).not.toHaveBeenCalled();
		expect(writeText).not.toHaveBeenCalled();
	});

	it.each([
		["comment", "https://github.com/o/r/issues/1"],
		["header", "https://github.com/o/r/pull/2"],
		["header", "https://dev.azure.com/o/p/_git/r/pullrequest/3"],
	] as const)(
		"has no Copy link in the %s popover for %s",
		async (placement, url) => {
			const button = assistSendButton(() => url, "Send", placement);
			document.body.append(button);
			await act(async () => button.click());
			expect(popover()).toBeTruthy();
			expect(popoverButton("Copy link")).toBeUndefined();
		},
	);
});
