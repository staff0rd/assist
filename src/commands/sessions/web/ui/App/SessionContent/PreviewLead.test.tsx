// @vitest-environment jsdom
import { ThemeProvider } from "@mui/material/styles";
import {
	cleanup,
	fireEvent,
	render,
	screen,
	within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { NewSessionDetails } from "../../../../shared/newSessionDetailsSchema";
import { createDesignTheme } from "../../designSystem/createDesignTheme";
import { KeepNewSessionSettingsContext } from "../../useKeepNewSessionSettings";
import { PrPreviewPane } from "./PrPreviewSlideInPane/PrPreviewPane";

afterEach(cleanup);

function renderPane(newSession: NewSessionDetails) {
	const onDecision = vi.fn();
	const keep = vi.fn();
	const { container } = render(
		<ThemeProvider theme={createDesignTheme("dark")}>
			<KeepNewSessionSettingsContext.Provider value={keep}>
				<PrPreviewPane
					sessionId="s1"
					preview={{
						requestId: "r1",
						title: "New session",
						body: "Fix the thing",
						prNumber: null,
						kind: "new-session",
						newSession,
					}}
					onDecision={onDecision}
				/>
			</KeepNewSessionSettingsContext.Provider>
		</ThemeProvider>,
	);
	const band = screen.getByTestId("new-session-band");
	return { onDecision, keep, container, band };
}

describe("a new session's desktop pane", () => {
	it.each([
		["draft", "Draft"],
		["bug", "Bug"],
		["prompt", "Prompt"],
	] as const)("titles and labels a %s session", (type, chip) => {
		renderPane({ type, repo: "target" });
		expect(screen.getByText("New session")).toBeTruthy();
		expect(screen.getByText(chip)).toBeTruthy();
		expect(
			screen.getByRole("button", { name: "Close without deciding" }),
		).toBeTruthy();
	});

	it("shows only the repo in the band and only the prompt in the body, and starts the session", () => {
		const { onDecision, container, band } = renderPane({
			type: "draft",
			repo: "target",
		});
		expect(band.textContent).toBe("Starts intarget");
		expect(container.querySelector(".markdown")?.textContent?.trim()).toBe(
			"Fix the thing",
		);
		expect(screen.queryByRole("button", { name: "Approve" })).toBeNull();

		fireEvent.click(screen.getByRole("button", { name: "Start session" }));
		expect(onDecision).toHaveBeenCalledExactlyOnceWith(
			"approve",
			expect.anything(),
		);
	});

	const switchNames = () =>
		screen
			.queryAllByRole<HTMLInputElement>("switch")
			.map((s) => [s.closest("label")?.textContent, s.checked]);

	it.each([
		[
			"draft",
			true,
			[
				["Auto start", false],
				["Yolo", true],
			],
		],
		[
			"bug",
			false,
			[
				["Auto start", false],
				["Yolo", false],
			],
		],
		["prompt", true, [["Yolo", true]]],
	] as const)(
		"opens a %s session's switches from a repo yolo of %s",
		(type, yolo, expected) => {
			renderPane({ type, repo: "target", yolo });
			expect(switchNames()).toEqual(expected);
		},
	);

	it("opens with the settings kept from an earlier preview", () => {
		renderPane({
			type: "draft",
			repo: "target",
			yolo: true,
			settings: { yolo: false, autoStart: true },
		});
		expect(switchNames()).toEqual([
			["Auto start", true],
			["Yolo", false],
		]);
	});

	it("reports each change so it can be kept", () => {
		const { keep } = renderPane({ type: "bug", repo: "target", yolo: true });
		expect(keep).not.toHaveBeenCalled();
		fireEvent.click(screen.getByLabelText("Yolo"));
		expect(keep).toHaveBeenCalledExactlyOnceWith("s1", "r1", {
			yolo: false,
			autoStart: false,
		});
	});

	it("starts the session with the chosen settings", () => {
		const { onDecision } = renderPane({
			type: "draft",
			repo: "target",
			yolo: true,
		});
		fireEvent.click(screen.getByLabelText("Yolo"));
		fireEvent.click(screen.getByLabelText("Auto start"));
		fireEvent.click(screen.getByRole("button", { name: "Start session" }));
		expect(onDecision).toHaveBeenCalledExactlyOnceWith(
			"approve",
			expect.objectContaining({
				newSession: { yolo: false, autoStart: true },
			}),
		);
	});

	it.each([
		[{ start: "new" as const }, "On branch feat/x", false],
		[{ start: "held" as const, node: "mac" }, "On branch feat/x on mac", true],
		[
			{ start: "default" as const, ref: "origin/main" },
			"On a new branch off origin/main, the default branch",
			false,
		],
	])("says where a branch starts for %j", (start, text, warns) => {
		const { band } = renderPane({
			type: "prompt",
			repo: "target",
			branch: { name: "feat/x", ...start },
		});
		expect(band.textContent).toContain(text);
		expect(
			within(band).queryByText(/another session may be using/) !== null,
		).toBe(warns);
	});
});
