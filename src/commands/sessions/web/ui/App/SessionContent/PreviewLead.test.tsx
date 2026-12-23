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
import { PrPreviewPane } from "./PrPreviewSlideInPane/PrPreviewPane";

afterEach(cleanup);

function renderPane(newSession: NewSessionDetails) {
	const onDecision = vi.fn();
	const { container } = render(
		<ThemeProvider theme={createDesignTheme("dark")}>
			<PrPreviewPane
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
		</ThemeProvider>,
	);
	const band = screen.getByTestId("new-session-band");
	return { onDecision, container, band };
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
