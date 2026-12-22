// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { type ReactElement, useState } from "react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SessionDiffSplit } from "./SessionDiffSplit";
import { DiffPanelsProvider, useDiffPanels } from "../../useDiffPanels";
import { useApiNode } from "../../../useApiNode";

vi.mock("../../DiffContent", () => ({
	DiffContent: ({
		cwd,
		mode,
		onToggleMode,
		onClose,
	}: {
		cwd: string;
		mode?: string;
		onToggleMode?: () => void;
		onClose?: () => void;
	}) => {
		const [note, setNote] = useState("");
		const node = useApiNode();
		return (
			<div data-testid="diff" data-cwd={cwd} data-mode={mode} data-node={node}>
				<button type="button" onClick={onToggleMode}>
					toggle mode
				</button>
				<button type="button" onClick={onClose}>
					close diff
				</button>
				<input
					aria-label="note"
					value={note}
					onChange={(event) => setNote(event.target.value)}
				/>
			</div>
		);
	},
}));

afterEach(cleanup);

const cwds: Record<string, string> = { "card-1": "/one", "card-2": "/two" };
const nodes: Record<string, string> = { "card-2": "mac" };

function OpenPanelButton({ sessionId }: { sessionId: string }) {
	const { togglePanel } = useDiffPanels();
	return (
		<button
			type="button"
			onClick={() =>
				togglePanel(sessionId, {
					cwd: cwds[sessionId] ?? "",
					scope: "all",
					node: nodes[sessionId],
				})
			}
		>
			open {sessionId}
		</button>
	);
}

function Harness({ liveIds }: { liveIds: string[] }) {
	const [activeId, setActiveId] = useState("card-1");
	return (
		<DiffPanelsProvider sessionIds={liveIds} onActivateSession={() => {}}>
			<OpenPanelButton sessionId="card-1" />
			<OpenPanelButton sessionId="card-2" />
			<button
				type="button"
				onClick={() => setActiveId(activeId === "card-1" ? "card-2" : "card-1")}
			>
				switch
			</button>
			<SessionDiffSplit sessionId={activeId} sessions={[]} sendInput={() => {}}>
				<div data-testid="terminal" />
			</SessionDiffSplit>
		</DiffPanelsProvider>
	);
}

function harness(liveIds: string[]): ReactElement {
	return (
		<MemoryRouter>
			<Harness liveIds={liveIds} />
		</MemoryRouter>
	);
}

function renderSplit(liveIds: string[] = ["card-1", "card-2"]) {
	return render(harness(liveIds));
}

function terminalColumn(): HTMLElement {
	const column = screen.getByTestId("terminal").parentElement;
	if (column === null) throw new Error("terminal has no column");
	return column;
}

function widthOf(el: HTMLElement): string {
	return globalThis.getComputedStyle(el).width;
}

function slidePanel(): HTMLElement {
	const panel = screen.getByTestId("diff").closest("[aria-hidden]");
	if (!(panel instanceof HTMLElement)) throw new Error("diff has no panel");
	return panel;
}

function expectNoOpenDiff() {
	const diff = screen.queryByTestId("diff");
	if (diff) expect(diff.closest('[aria-hidden="true"]')).not.toBeNull();
}

function finishSlide(panel: HTMLElement) {
	fireEvent.transitionEnd(panel, { propertyName: "transform" });
}

function noteInput(): HTMLInputElement {
	return screen.getByLabelText("note") as HTMLInputElement;
}

function clickButton(name: string) {
	fireEvent.click(screen.getByRole("button", { name }));
}

function openPanel(sessionId = "card-1") {
	clickButton(`open ${sessionId}`);
}

function toggleMode() {
	clickButton("toggle mode");
}

function switchSession() {
	clickButton("switch");
}

describe("SessionDiffSplit", () => {
	it("gives the terminal the whole area while no panel is open", () => {
		renderSplit();

		expect(widthOf(terminalColumn())).toBe("100%");
		expect(screen.queryByTestId("diff")).toBeNull();
	});

	it("splits the area evenly in half mode", () => {
		renderSplit();
		openPanel();

		expect(widthOf(terminalColumn())).toBe("50%");
		expect(widthOf(slidePanel())).toBe("50%");
	});

	it("collapses the terminal and fills the area in full mode", () => {
		renderSplit();
		openPanel();

		toggleMode();

		expect(widthOf(terminalColumn())).toBe("0%");
		expect(widthOf(slidePanel())).toBe("100%");
	});

	it("returns to the even split when full mode is turned off", () => {
		renderSplit();
		openPanel();

		toggleMode();
		toggleMode();

		expect(widthOf(terminalColumn())).toBe("50%");
	});

	it("slides the panel out when it closes, restoring the terminal", () => {
		renderSplit();
		openPanel();
		const panel = slidePanel();

		clickButton("close diff");

		expect(widthOf(terminalColumn())).toBe("100%");
		expect(panel.getAttribute("aria-hidden")).toBe("true");
		expect(screen.getByTestId("diff")).toBeTruthy();

		finishSlide(panel);
		expect(screen.queryByTestId("diff")).toBeNull();
	});

	it("keeps the full width while a full panel slides out", () => {
		renderSplit();
		openPanel();
		toggleMode();
		const panel = slidePanel();

		clickButton("close diff");

		expect(widthOf(panel)).toBe("100%");
	});
});

describe("SessionDiffSplit session switching", () => {
	it("shows only the active session's panel", () => {
		renderSplit();
		openPanel("card-2");

		expect(screen.queryByTestId("diff")).toBeNull();

		switchSession();

		expect(screen.getByTestId("diff").dataset.cwd).toBe("/two");
	});

	it("queries the node the panel was opened for without an outer node context", () => {
		renderSplit();
		openPanel("card-2");

		switchSession();

		expect(screen.getByTestId("diff").dataset.node).toBe("mac");
	});

	it("restores the remembered mode when the session becomes active again", () => {
		renderSplit();
		openPanel("card-1");
		toggleMode();

		switchSession();
		switchSession();

		expect(screen.getByTestId("diff").dataset.mode).toBe("full");
		expect(widthOf(terminalColumn())).toBe("0%");
	});

	it("keeps a closed panel closed after switching away and back", () => {
		renderSplit();
		openPanel("card-1");
		clickButton("close diff");

		switchSession();
		switchSession();

		expectNoOpenDiff();
	});

	it("swaps in the newly active session's diff body", () => {
		renderSplit();
		openPanel("card-1");
		openPanel("card-2");
		fireEvent.change(noteInput(), { target: { value: "typed" } });

		switchSession();

		expect(screen.getByTestId("diff").dataset.cwd).toBe("/two");
		expect(noteInput().value).toBe("");
	});

	it("drops the panel of a session that is no longer present", () => {
		const { rerender } = renderSplit();
		openPanel("card-1");
		openPanel("card-2");

		rerender(harness(["card-2"]));

		expectNoOpenDiff();

		switchSession();

		expect(screen.getByTestId("diff").dataset.cwd).toBe("/two");
	});
});
