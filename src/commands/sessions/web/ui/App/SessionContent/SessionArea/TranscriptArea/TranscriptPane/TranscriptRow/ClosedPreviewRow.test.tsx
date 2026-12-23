// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { TranscriptRow } from "../TranscriptRow";

afterEach(cleanup);

it("names the closed preview and says no decision was made", () => {
	render(
		<TranscriptRow
			message={{ role: "closed", title: "Plan", kind: "ask", prNumber: null }}
			term=""
		/>,
	);

	expect(screen.getByText("Ask: Plan")).toBeTruthy();
	expect(screen.getByText("Closed without a decision")).toBeTruthy();
});
