// @vitest-environment jsdom
import {
	cleanup,
	fireEvent,
	render,
	screen,
	within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LinkState } from "../../../../../../daemon/links/LinkStatus";
import { RepoSelectionContext } from "../../../../useRepoSelectionContext";
import { NodeSelectionContext } from "../../../../useNodeSelectionContext";
import { NewSessionDialog } from "./NewSessionDialog";
import { useNewSessionDraft } from "./useNewSessionDraft";

vi.mock("../../../../slashSuggestions/useSlashCommands", () => ({
	useSlashCommands: () => [],
}));

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

const clones: Record<string, string | undefined> = {
	wsl: "/home/u/ios",
	win: "C:\\git\\ios",
	mac: "/Users/u/ios",
};

function Dialog({ onCreateHarness }: { onCreateHarness: () => void }) {
	const draft = useNewSessionDraft(0, () => ({
		mode: "prompt",
		harnesses: {},
		pending: false,
	}));
	return (
		draft && (
			<NewSessionDialog
				draft={draft}
				launchers={{
					onCreateDesign: vi.fn(),
					onCreateHarness,
					onCreateAssist: vi.fn(),
				}}
				onClose={vi.fn()}
			/>
		)
	);
}

function renderPinned({
	macState,
	macCloned = true,
}: {
	macState?: LinkState;
	macCloned?: boolean;
}) {
	vi.stubGlobal(
		"fetch",
		vi.fn(async (url: string) =>
			Response.json(
				url.includes("/api/repo-location")
					? { cloneTarget: "/Users/u/git/ios" }
					: {},
			),
		),
	);
	const links = [
		{ name: "win", url: "ws://win", state: "connected" as const },
		...(macState ? [{ name: "mac", url: "ws://mac", state: macState }] : []),
	];
	const onCreateHarness = vi.fn();
	render(
		<NodeSelectionContext.Provider
			value={{
				nodes: { local: "wsl", links },
				names: ["wsl", ...links.map((l) => l.name)],
				visible: true,
				selected: "win",
				select: () => {},
			}}
		>
			<RepoSelectionContext.Provider
				value={{
					repos: ["/home/u/ios"],
					selectedCwd: "/home/u/ios",
					worktreeCwd: "/home/u/ios",
					setSelectedCwd: () => {},
					cloneOn: (_cwd, node) =>
						node !== "mac" || macCloned ? clones[node ?? "wsl"] : undefined,
					originOf: () => "github.com/x/ios",
					pinOf: () => "mac",
				}}
			>
				<Dialog onCreateHarness={onCreateHarness} />
			</RepoSelectionContext.Provider>
		</NodeSelectionContext.Provider>,
	);
	return { onCreateHarness };
}

function nodeRadios() {
	return within(screen.getByRole("radiogroup", { name: "Node" })).getAllByRole(
		"radio",
	);
}

describe("NewSessionDialog pinned repo", () => {
	it("shows only the pinned node, locked, regardless of the selected machine", () => {
		renderPinned({ macState: "connected" });

		const radios = nodeRadios();
		expect(radios.map((r) => r.textContent)).toEqual(["mac"]);
		expect(radios[0].getAttribute("aria-checked")).toBe("true");
		expect(radios[0]).toHaveProperty("disabled", true);
		expect(screen.getByText("sessions.node").parentElement?.textContent).toBe(
			"Pinned by sessions.node",
		);
	});

	it("launches on the pinned node in its own clone", () => {
		const { onCreateHarness } = renderPinned({ macState: "connected" });

		fireEvent.keyDown(screen.getByRole("textbox", { name: "Prompt" }), {
			key: "Enter",
		});

		expect(onCreateHarness).toHaveBeenCalledWith(
			"claude",
			"",
			"/Users/u/ios",
			"mac",
		);
	});

	it("shows the reason and disables Start when the pinned node is disconnected", () => {
		const { onCreateHarness } = renderPinned({ macState: "disconnected" });

		expect(screen.getByRole("alert").textContent).toBe(
			"mac unavailable: link disconnected. This repo only runs on mac.",
		);
		const start = screen.getByRole("button", { name: /Start session/ });
		expect(start).toHaveProperty("disabled", true);
		fireEvent.keyDown(screen.getByRole("textbox", { name: "Prompt" }), {
			key: "Enter",
		});
		expect(onCreateHarness).not.toHaveBeenCalled();
	});

	it("shows the reason when the pinned node is not linked", () => {
		renderPinned({});

		expect(screen.getByRole("alert").textContent).toBe(
			"mac unavailable: not linked. This repo only runs on mac.",
		);
	});

	it("offers to clone on the pinned node when it has no clone", async () => {
		renderPinned({ macState: "connected", macCloned: false });

		expect(await screen.findByRole("button", { name: /Clone/ })).toBeTruthy();
		expect(screen.queryByRole("alert")).toBeNull();
	});
});
