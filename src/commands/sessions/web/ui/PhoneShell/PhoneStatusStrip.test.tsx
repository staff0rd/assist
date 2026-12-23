// @vitest-environment jsdom
import { ThemeProvider } from "@mui/material/styles";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createDesignTheme } from "../designSystem/createDesignTheme";
import type { SessionInfo } from "../types";
import { PhoneStatusStrip } from "./PhoneStatusStrip";

afterEach(cleanup);

function renderStrip(extra: Partial<SessionInfo>) {
	const session: SessionInfo = {
		id: "s1",
		name: "s1",
		status: "running",
		commandType: "claude",
		startedAt: 0,
		cwd: "/Users/me/git/assist",
		...extra,
	};
	render(
		<ThemeProvider theme={createDesignTheme("dark", "touch")}>
			<PhoneStatusStrip session={session} localNode="mac" />
		</ThemeProvider>,
	);
}

describe("PhoneStatusStrip", () => {
	it("shows the repo and the local node", () => {
		renderStrip({});
		expect(screen.getByTestId("strip-repo").textContent).toBe("assist");
		expect(screen.getByTestId("strip-node").textContent).toBe("mac");
	});

	it("shows a linked node once", () => {
		renderStrip({ node: "pc" });
		expect(screen.getByTestId("strip-node").textContent).toBe("pc");
		expect(screen.queryByTestId("node-badge")).toBeNull();
	});

	it("shows the reported model beside the SDK badge", () => {
		renderStrip({
			sdk: true,
			model: "claude-sonnet-5-6",
			reportedModel: "claude-opus-5-6",
		});
		const badge = screen.getByTestId("model-badge");
		expect(badge.textContent).toBe("Opus 5.6");
		expect(badge.previousElementSibling?.textContent).toBe("SDK");
	});

	it("shows the launch model until one is reported", () => {
		renderStrip({ sdk: true, model: "gpt-6.1-sol" });
		expect(screen.getByTestId("model-badge").textContent).toBe("gpt-6.1-sol");
	});

	it("shows no model badge when no model is known", () => {
		renderStrip({ sdk: true });
		expect(screen.getByText("SDK")).toBeTruthy();
		expect(screen.queryByTestId("model-badge")).toBeNull();
	});

	it("shows no model badge on a terminal session", () => {
		renderStrip({ model: "claude-opus-5-6" });
		expect(screen.queryByTestId("model-badge")).toBeNull();
	});

	it("marks a manual check with a wrench head", () => {
		renderStrip({
			status: "waiting",
			pendingPrPreview: {
				requestId: "req-1",
				title: "Check",
				body: "body",
				prNumber: null,
				kind: "check",
			},
		});
		const pill = screen.getByTestId("wrench-head").parentElement;
		expect(pill?.textContent).toBe(" Check");
	});
});
