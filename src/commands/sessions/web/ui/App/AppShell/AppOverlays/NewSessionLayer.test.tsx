// @vitest-environment jsdom
import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
	within,
} from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { NewSessionLayer } from "./NewSessionLayer";
import { NodeSelectionContext } from "../../../useNodeSelectionContext";
import { RepoSelectionContext } from "../../../useRepoSelectionContext";

beforeAll(() => {
	Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

function renderAt(path: string) {
	vi.stubGlobal(
		"fetch",
		vi.fn(async () => Response.json({ mode: "bug" })),
	);
	const onCreate = vi.fn();
	const onCreateAssist = vi.fn();
	const selectNode = vi.fn();
	const router = createMemoryRouter(
		[
			{
				path: "*",
				element: (
					<RepoSelectionContext.Provider
						value={{
							repos: ["/git/alpha", "/git/beta"],
							selectedCwd: "/git/alpha",
							worktreeCwd: "/git/alpha",
							setSelectedCwd: vi.fn(),
							cloneOn: (cwd) => cwd,
							originOf: () => undefined,
							pinOf: () => undefined,
						}}
					>
						<NodeSelectionContext.Provider
							value={{
								nodes: null,
								names: [],
								visible: false,
								selected: undefined,
								select: selectNode,
							}}
						>
							<NewSessionLayer
								launchers={{
									onCreateDesign: vi.fn(),
									onCreateHarness: (harness: string, ...rest: unknown[]) => {
										if (harness === "claude") onCreate(...rest);
									},
									onCreateAssist,
								}}
							/>
						</NodeSelectionContext.Provider>
					</RepoSelectionContext.Provider>
				),
			},
		],
		{ initialEntries: [path] },
	);
	render(<RouterProvider router={router} />);
	return Object.assign(router, { onCreate, onCreateAssist, selectNode });
}

function checkedMode() {
	return within(screen.getByRole("radiogroup", { name: "Mode" }))
		.getAllByRole("radio")
		.find((radio) => radio.getAttribute("aria-checked") === "true")
		?.textContent;
}

function promptInput() {
	return screen.getByRole("textbox", { name: "Prompt" }) as HTMLTextAreaElement;
}

function repoInput() {
	return screen.getByRole("combobox", { name: "Repo" }) as HTMLInputElement;
}

async function openDialog() {
	await act(async () => {});
	fireEvent.keyDown(document, { key: "n", code: "KeyN", ctrlKey: true });
	await act(async () => {});
}

function fillDraft() {
	fireEvent.change(promptInput(), { target: { value: "add a thing" } });
	fireEvent.focus(repoInput());
	fireEvent.change(repoInput(), { target: { value: "beta" } });
	fireEvent.keyDown(repoInput(), { key: "Tab" });
	fireEvent.click(screen.getByRole("radio", { name: /^draft/ }));
}

describe("NewSessionLayer ?new", () => {
	it("opens the dialog in the default mode when mounted at ?new", async () => {
		renderAt("/?new");

		expect(await screen.findByRole("textbox", { name: "Prompt" })).toBeTruthy();
		expect(checkedMode()).toBe("bug · Claude");
	});

	it("strips the new param with a replace", async () => {
		const router = renderAt("/sessions?new&keep=1");

		await screen.findByRole("textbox", { name: "Prompt" });
		expect(router.state.location.pathname).toBe("/sessions");
		expect(router.state.location.search).toBe("?keep=1");
		expect(router.state.historyAction).toBe("REPLACE");
	});

	it("prefills the prompt from the new param with the caret at the end", async () => {
		renderAt(`/next?new=${encodeURIComponent("Issue #4: fix it")}`);

		await screen.findByRole("textbox", { name: "Prompt" });
		expect(promptInput().value).toBe("Issue #4: fix it");
		expect(promptInput().selectionStart).toBe(16);
		expect(checkedMode()).toBe("bug · Claude");
	});

	it("targets the repo from the newCwd param and strips it", async () => {
		const router = renderAt(
			`/next?new=${encodeURIComponent("Issue o/b#4: fix it")}&newCwd=${encodeURIComponent("/git/beta")}`,
		);

		await screen.findByRole("textbox", { name: "Prompt" });
		expect(repoInput().value).toBe("beta");
		expect(router.state.location.search).toBe("");
	});

	it("opens in the mode from the newMode param and strips it", async () => {
		const router = renderAt(
			`/sessions?new=${encodeURIComponent("From session 38")}&newCwd=${encodeURIComponent("/git/beta")}&newMode=draft`,
		);

		await screen.findByRole("textbox", { name: "Prompt" });
		expect(checkedMode()).toBe("draft · Claude");
		expect(repoInput().value).toBe("beta");
		expect(promptInput().value).toBe("From session 38");
		expect(promptInput().selectionStart).toBe(15);
		expect(router.state.location.search).toBe("");
	});

	it("selects the node from the newNode param and strips it", async () => {
		const router = renderAt(
			`/sessions?new=${encodeURIComponent("From session 38")}&newCwd=${encodeURIComponent("/git/beta")}&newNode=win`,
		);

		await screen.findByRole("textbox", { name: "Prompt" });
		expect(router.selectNode).toHaveBeenCalledWith("win");
		expect(router.state.location.search).toBe("");
	});

	it("leaves the node alone without the newNode param", async () => {
		const router = renderAt("/sessions?new=hi");

		await screen.findByRole("textbox", { name: "Prompt" });
		expect(router.selectNode).not.toHaveBeenCalled();
	});

	it("ignores an unknown newMode", async () => {
		renderAt("/sessions?new=hi&newMode=nope");

		await screen.findByRole("textbox", { name: "Prompt" });
		expect(checkedMode()).toBe("bug · Claude");
	});

	it("stays closed without the new param", async () => {
		renderAt("/sessions");

		await act(async () => {});
		expect(screen.queryByRole("textbox", { name: "Prompt" })).toBeNull();
	});

	it("opens after navigating to ?new from another route", async () => {
		const router = renderAt("/sessions");
		await act(async () => {});
		expect(screen.queryByRole("textbox", { name: "Prompt" })).toBeNull();

		await act(() => router.navigate("/?new"));

		expect(await screen.findByRole("textbox", { name: "Prompt" })).toBeTruthy();
		expect(router.state.location.search).toBe("");
	});
});

describe("NewSessionLayer draft", { timeout: 20_000 }, () => {
	it("restores the prompt, repo and mode after the dialog is dismissed", async () => {
		renderAt("/sessions");

		await openDialog();
		fillDraft();
		fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
		expect(screen.queryByRole("dialog")).toBeNull();

		await openDialog();
		expect(promptInput().value).toBe("add a thing");
		expect(repoInput().value).toBe("beta");
		expect(checkedMode()).toBe("draft · Claude");
	});

	it("restores the prompt caret after the dialog is dismissed", async () => {
		renderAt("/sessions");

		await openDialog();
		fireEvent.change(promptInput(), { target: { value: "add a thing" } });
		promptInput().focus();
		promptInput().setSelectionRange(4, 5);
		fireEvent.select(promptInput());
		fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });

		await openDialog();
		expect(document.activeElement).toBe(promptInput());
		expect(promptInput().selectionStart).toBe(4);
		expect(promptInput().selectionEnd).toBe(5);
	});

	it("refocuses the repo selector when it was focused on dismiss", async () => {
		renderAt("/sessions");

		await openDialog();
		repoInput().focus();
		fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });

		await openDialog();
		expect(document.activeElement).toBe(repoInput());
	});

	it("refocuses the checked mode when the mode was focused on dismiss", async () => {
		renderAt("/sessions");

		await openDialog();
		fireEvent.click(screen.getByRole("radio", { name: /^draft/ }));
		screen.getByRole("radio", { name: /^draft/ }).focus();
		fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });

		await openDialog();
		expect(document.activeElement).toBe(
			screen.getByRole("radio", { name: /^draft/ }),
		);
	});

	it("starts fresh on the selected repo after a session is launched", async () => {
		const { onCreateAssist } = renderAt("/sessions");

		await openDialog();
		fillDraft();
		fireEvent.keyDown(promptInput(), { key: "Enter" });
		expect(onCreateAssist).toHaveBeenCalledWith(
			["draft", "--once", "--harness", "claude", "--no-model", "add a thing"],
			"/git/beta",
		);

		await openDialog();
		expect(promptInput().value).toBe("");
		expect(repoInput().value).toBe("alpha");
		expect(checkedMode()).toBe("bug · Claude");
		expect(document.activeElement).toBe(promptInput());
	});
});
