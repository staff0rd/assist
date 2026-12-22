// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import type { PayloadBudget } from "./payloadBudget";
import { SessionInstructionsCard } from "./SessionInstructionsCard";

afterEach(cleanup);

function renderCard(overrides: Partial<PayloadBudget> = {}) {
	const budget: PayloadBudget = {
		chars: 45_000,
		loaded: 45_000,
		omitted: 0,
		shipped: 9_000,
		rules: 30_000,
		shared: 6_000,
		cutSection: undefined,
		...overrides,
	};
	const { container } = render(
		<MemoryRouter>
			<SessionInstructionsCard
				budget={budget}
				shortening={{ onSuggest: () => {}, unavailable: undefined }}
			/>
		</MemoryRouter>,
	);
	return container.textContent;
}

describe("SessionInstructionsCard", () => {
	it("shows the total loaded with no limit, and offers shortening", () => {
		const text = renderCard();
		expect(text).toContain("45,000 chars loaded");
		expect(text).toContain("Your rules · 30,000");
		expect(text).toContain("Shared rules · 6,000");
		expect(text).not.toMatch(/limit|10,000|preview/i);
		expect(screen.queryByRole("alert")).toBeNull();
		expect(
			screen.getByRole("button", { name: "Suggest shortening" }),
		).toBeTruthy();
	});

	it("reports what does not load and offers shortening", () => {
		const text = renderCard({
			loaded: 40_000,
			omitted: 5_000,
			cutSection: "Your rules",
		});
		expect(text).toContain("40,000 chars loaded");
		expect(text).toContain("5,000 not loaded");
		expect(screen.getByRole("alert").textContent).toContain(
			"The last 5,000 chars, from Your rules on,",
		);
		expect(
			screen.getByRole("button", { name: "Suggest shortening" }),
		).toBeTruthy();
	});
});
