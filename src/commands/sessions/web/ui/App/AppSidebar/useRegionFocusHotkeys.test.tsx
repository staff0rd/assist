// @vitest-environment jsdom
import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
} from "@testing-library/react";
import { useState } from "react";
import { MemoryRouter, useLocation, useNavigate } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeSessionInfo } from "../../../../../../test/mothers/makeSessionInfo";
import { isFocusHeld } from "../holdFocus";
import type { SidebarTab } from "../../types";
import { PrPreviewActions } from "../SessionContent/PrPreviewSlideInPane/PrPreviewPane/PrPreviewFooter/PrPreviewActions";
import { DiffPanelsProvider, useDiffPanels } from "../useDiffPanels";
import { SidebarCollapsedContext } from "../useSidebarCollapsedContext";
import {
	setPreviewWidthMode,
	usePreviewWidthMode,
} from "../usePreviewWidthMode";
import { useRegionFocusHotkeys } from "./useRegionFocusHotkeys";

const ALL_TOP_BAR_ACTIONS = ["focusAddAgent", "focusVsCode", "focusDone"];
let preview: false | "show" | "draft" | "pr" = false;
let topBarActions = ALL_TOP_BAR_ACTIONS;
let sessionIds = ["a"];
let selectedId = "a";

function Regions({ tab, collapsed }: { tab: SidebarTab; collapsed: boolean }) {
	const { pathname } = useLocation();
	const navigate = useNavigate();
	const { panelFor, togglePanel } = useDiffPanels();
	const panel = panelFor("a");
	const width = usePreviewWidthMode("a");
	return (
		<>
			<output aria-label="path">{pathname}</output>
			<output aria-label="width">{width}</output>
			<output aria-label="diff width">{panel?.mode ?? "closed"}</output>
			<button
				type="button"
				onClick={() => togglePanel("a", { cwd: "/repo", scope: "all" })}
			>
				open diff
			</button>
			<output aria-label="tab">{tab}</output>
			<button type="button" onClick={() => navigate("/backlog")}>
				open backlog
			</button>
			{!collapsed && tab === "active" && (
				<>
					{sessionIds.map((id) => (
						<button key={id} type="button" data-session-id={id}>
							{id === "a" ? "card" : `card ${id}`}
						</button>
					))}
					<button type="button" data-shortcut="focusDone">
						card done
					</button>
				</>
			)}
			{pathname === "/sessions" && (
				<>
					<div data-top-bar-session-id="a">
						{topBarActions.map((action) => (
							<button key={action} type="button" data-shortcut={action}>
								{action}
							</button>
						))}
					</div>
					<div data-terminal-session-id="a">
						<textarea aria-label="terminal" />
					</div>
				</>
			)}
			{pathname === "/backlog" && (
				<div data-backlog-focus="search">
					<input aria-label="search" />
				</div>
			)}
			{pathname.startsWith("/backlog/items/") && (
				<button type="button" data-backlog-focus="back">
					back
				</button>
			)}
			{pathname === "/sessions" && preview && (
				<div data-preview-session-id="a" tabIndex={-1}>
					preview
					{preview !== "show" && (
						<PrPreviewActions
							approveText="Approve"
							commentCount={0}
							newPr={false}
							canStart={preview === "draft"}
							onChainChange={() => {}}
							onAlsoToChannelChange={() => {}}
							onNewSessionSettingsChange={() => {}}
							onApprove={() => {}}
							onApproveAndStart={() => {}}
							onReject={() => {}}
							onRequestChanges={() => {}}
						/>
					)}
				</div>
			)}
			{panel && (
				<div data-diff-session-id="a" tabIndex={-1}>
					diff
				</div>
			)}
		</>
	);
}

function Hotkeys({ tab, collapsed }: { tab: SidebarTab; collapsed: boolean }) {
	const [currentTab, setCurrentTab] = useState(tab);
	const deselected = useLocation().pathname.startsWith("/backlog");
	useRegionFocusHotkeys({
		sessions: sessionIds.map((id) =>
			makeSessionInfo({
				id,
				cwd: "/repo",
				pendingPrPreview: preview
					? { requestId: "r", title: "t", body: "b", prNumber: null }
					: undefined,
			}),
		),
		activeId: deselected ? null : selectedId,
		tab: currentTab,
		onTabChange: setCurrentTab,
	});
	return <Regions tab={currentTab} collapsed={collapsed} />;
}

function Shell({ tab, collapsed }: { tab: SidebarTab; collapsed: boolean }) {
	const [isCollapsed, setIsCollapsed] = useState(collapsed);
	return (
		<SidebarCollapsedContext.Provider
			value={{
				collapsed: isCollapsed,
				onToggleCollapsed: () => setIsCollapsed((c) => !c),
			}}
		>
			<DiffPanelsProvider sessionIds={["a"]} onActivateSession={() => {}}>
				<Hotkeys tab={tab} collapsed={isCollapsed} />
			</DiffPanelsProvider>
		</SidebarCollapsedContext.Provider>
	);
}

function renderShell({
	path = "/sessions",
	tab = "active",
	collapsed = false,
}: {
	path?: string;
	tab?: SidebarTab;
	collapsed?: boolean;
} = {}) {
	render(
		<MemoryRouter initialEntries={[path]}>
			<Shell tab={tab} collapsed={collapsed} />
		</MemoryRouter>,
	);
}

let frames: FrameRequestCallback[] = [];

function pressAlt(code: string) {
	act(() => {
		document.activeElement?.dispatchEvent(
			new KeyboardEvent("keydown", { code, altKey: true, bubbles: true }),
		);
	});
	act(() => {
		while (frames.length > 0) frames.shift()?.(0);
	});
}

const animate = vi.fn();

beforeEach(() => {
	preview = false;
	topBarActions = ALL_TOP_BAR_ACTIONS;
	sessionIds = ["a"];
	selectedId = "a";
	setPreviewWidthMode("a", "half");
	frames = [];
	vi.stubGlobal("requestAnimationFrame", (frame: FrameRequestCallback) => {
		frames.push(frame);
		return frames.length;
	});
	animate.mockClear();
	HTMLElement.prototype.animate = animate;
	HTMLElement.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});

describe("useRegionFocusHotkeys", () => {
	it("Alt+A on /sessions reveals a collapsed sidebar on the history tab, then focuses the active card", () => {
		renderShell({ tab: "history", collapsed: true });

		pressAlt("KeyA");

		expect(screen.getByLabelText("path").textContent).toBe("/sessions");
		expect(screen.getByLabelText("tab").textContent).toBe("active");
		expect(document.activeElement).toBe(screen.getByText("card"));
	});

	it("Alt+A on the backlog focuses the last-selected card without leaving the backlog", () => {
		sessionIds = ["a", "b"];
		selectedId = "b";
		renderShell();
		fireEvent.click(screen.getByText("open backlog"));

		pressAlt("KeyA");

		expect(screen.getByLabelText("path").textContent).toBe("/backlog");
		expect(document.activeElement).toBe(screen.getByText("card b"));
		expect(isFocusHeld()).toBe(true);
	});

	it("Alt+A on a backlog item reveals a collapsed sidebar on the history tab before focusing", () => {
		renderShell({ path: "/backlog/items/a1", tab: "history", collapsed: true });

		pressAlt("KeyA");

		expect(screen.getByLabelText("path").textContent).toBe("/backlog/items/a1");
		expect(screen.getByLabelText("tab").textContent).toBe("active");
		expect(document.activeElement).toBe(screen.getByText("card"));
	});

	it("Alt+A on the backlog falls back to the first card when the last-selected session is gone", () => {
		sessionIds = ["a", "b"];
		selectedId = "c";
		renderShell();
		fireEvent.click(screen.getByText("open backlog"));

		pressAlt("KeyA");

		expect(screen.getByLabelText("path").textContent).toBe("/backlog");
		expect(document.activeElement).toBe(screen.getByText("card"));
	});

	it("Alt+A with a preview open first only focuses the card, leaving the preview width alone", () => {
		preview = "show";
		renderShell();
		screen.getByLabelText("terminal").focus();

		pressAlt("KeyA");

		expect(document.activeElement).toBe(screen.getByText("card"));
		expect(screen.getByLabelText("width").textContent).toBe("half");
	});

	it("Alt+A again on the focused card toggles the preview between half and full, keeping focus", () => {
		preview = "pr";
		renderShell();
		pressAlt("KeyA");

		pressAlt("KeyA");
		expect(screen.getByLabelText("width").textContent).toBe("full");
		expect(document.activeElement).toBe(screen.getByText("card"));

		pressAlt("KeyA");
		expect(screen.getByLabelText("width").textContent).toBe("half");
		expect(document.activeElement).toBe(screen.getByText("card"));
	});

	it("Alt+A on a focused card with no preview just keeps it focused", () => {
		renderShell();
		pressAlt("KeyA");

		pressAlt("KeyA");

		expect(screen.getByLabelText("width").textContent).toBe("half");
		expect(document.activeElement).toBe(screen.getByText("card"));
	});

	it("Alt+A again on the focused card toggles an open diff panel when no preview is open", () => {
		renderShell();
		fireEvent.click(screen.getByText("open diff"));
		pressAlt("KeyA");

		pressAlt("KeyA");
		expect(screen.getByLabelText("diff width").textContent).toBe("full");
		expect(document.activeElement).toBe(screen.getByText("card"));

		pressAlt("KeyA");
		expect(screen.getByLabelText("diff width").textContent).toBe("half");
		expect(document.activeElement).toBe(screen.getByText("card"));
	});

	it("Alt+A again on the focused card leaves the diff width alone when it is not open", () => {
		renderShell();
		pressAlt("KeyA");

		pressAlt("KeyA");

		expect(screen.getByLabelText("diff width").textContent).toBe("closed");
		expect(screen.getByLabelText("width").textContent).toBe("half");
		expect(document.activeElement).toBe(screen.getByText("card"));
	});

	it("Alt+A again on the focused card toggles the preview, not the diff, when both are open", () => {
		preview = "show";
		renderShell();
		fireEvent.click(screen.getByText("open diff"));
		pressAlt("KeyA");

		pressAlt("KeyA");

		expect(screen.getByLabelText("width").textContent).toBe("full");
		expect(screen.getByLabelText("diff width").textContent).toBe("half");
		expect(document.activeElement).toBe(screen.getByText("card"));
	});

	it("Alt+A on the backlog never toggles the preview width", () => {
		preview = "show";
		renderShell();
		fireEvent.click(screen.getByText("open backlog"));

		pressAlt("KeyA");
		pressAlt("KeyA");

		expect(document.activeElement).toBe(screen.getByText("card"));
		expect(screen.getByLabelText("width").textContent).toBe("half");
	});

	it("Alt+A holds card focus so the terminal auto-focus leaves it alone", () => {
		renderShell();

		pressAlt("KeyA");

		expect(isFocusHeld()).toBe(true);
	});

	it("Alt+S focuses the active terminal", () => {
		renderShell();
		screen.getByText("card").focus();

		pressAlt("KeyS");

		expect(document.activeElement).toBe(screen.getByLabelText("terminal"));
	});

	it("Alt+S on the backlog list focuses the search field without leaving the backlog", () => {
		renderShell({ path: "/backlog" });

		pressAlt("KeyS");

		expect(screen.getByLabelText("path").textContent).toBe("/backlog");
		expect(document.activeElement).toBe(screen.getByLabelText("search"));
	});

	it("Alt+S on a backlog item page focuses the back button", () => {
		renderShell({ path: "/backlog/items/a1" });

		pressAlt("KeyS");

		expect(screen.getByLabelText("path").textContent).toBe("/backlog/items/a1");
		expect(document.activeElement).toBe(screen.getByText("back"));
	});

	it("Alt+D opens and focuses the diff, then closes it back to the terminal", () => {
		renderShell();

		pressAlt("KeyD");
		expect(document.activeElement).toBe(screen.getByText("diff"));

		pressAlt("KeyD");
		expect(screen.queryByText("diff")).toBeNull();
		expect(document.activeElement).toBe(screen.getByLabelText("terminal"));
	});

	it("Alt+D focuses an open diff instead of closing it when focus is elsewhere", () => {
		renderShell();
		pressAlt("KeyD");
		screen.getByLabelText("terminal").focus();

		pressAlt("KeyD");

		expect(document.activeElement).toBe(screen.getByText("diff"));
	});

	it("rings the region that receives focus", () => {
		renderShell();

		pressAlt("KeyS");

		const [keyframes] = animate.mock.calls[0] as [Keyframe[]];
		expect(keyframes[0]).toMatchObject({ outlineOffset: "-2px" });
		expect(animate.mock.contexts[0]).toBe(
			screen.getByLabelText("terminal").parentElement,
		);
	});

	it("Alt+D focuses an open show-only preview pane instead of the diff, then returns to the terminal leaving it open", () => {
		preview = "show";
		renderShell();
		screen.getByLabelText("terminal").focus();

		pressAlt("KeyD");
		expect(document.activeElement).toBe(screen.getByText("preview"));
		expect(screen.queryByText("diff")).toBeNull();

		pressAlt("KeyD");
		expect(document.activeElement).toBe(screen.getByLabelText("terminal"));
		expect(screen.getByText("preview")).toBeTruthy();
	});

	it.each([
		["draft", "Approve"],
		["pr", "Approve"],
	] as const)(
		"Alt+D on a %s preview focuses its %s button, then returns to the terminal",
		(kind, label) => {
			const matches = Element.prototype.matches;
			vi.spyOn(Element.prototype, "matches").mockImplementation(
				function matchesWithoutFocusVisible(this: Element, selector: string) {
					return selector === ":focus-visible"
						? false
						: matches.call(this, selector);
				},
			);
			preview = kind;
			renderShell();
			screen.getByLabelText("terminal").focus();

			pressAlt("KeyD");
			const button = screen.getByRole("button", { name: label });
			expect(document.activeElement).toBe(button);
			expect(button.classList).toContain("Mui-focusVisible");
			expect(animate.mock.contexts.at(-1)).toBe(
				document.querySelector("[data-preview-session-id]"),
			);

			pressAlt("KeyD");
			expect(document.activeElement).toBe(screen.getByLabelText("terminal"));
		},
	);

	it.each([
		["KeyZ", "focusAddAgent"],
		["KeyX", "focusVsCode"],
		["KeyC", "focusDone"],
	])(
		"%s focuses the top bar's %s button from another route, holding focus from the terminal",
		(code, action) => {
			renderShell({ path: "/config" });

			pressAlt(code);

			expect(screen.getByLabelText("path").textContent).toBe("/sessions");
			expect(document.activeElement).toBe(screen.getByText(action));
			expect(isFocusHeld()).toBe(true);
		},
	);

	it("leaves Tab to move on from a focused top bar button", () => {
		renderShell();
		pressAlt("KeyZ");

		const focused = document.activeElement as HTMLElement;
		expect(focused.tabIndex).toBe(0);
		expect(fireEvent.keyDown(focused, { key: "Tab" })).toBe(true);
	});

	it("does nothing when the top bar lacks the button, even if a card has one", () => {
		topBarActions = ["focusAddAgent"];
		renderShell();
		const terminal = screen.getByLabelText("terminal");
		terminal.focus();

		pressAlt("KeyC");

		expect(document.activeElement).toBe(terminal);
		expect(animate).not.toHaveBeenCalled();
	});
});
