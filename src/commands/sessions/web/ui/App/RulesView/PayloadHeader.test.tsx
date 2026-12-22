// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, expect, it } from "vitest";
import { PayloadHeader } from "./PayloadHeader";

afterEach(cleanup);

it("offers shortening when all the instructions load", () => {
	render(
		<MemoryRouter>
			<PayloadHeader
				cwd="/repo"
				markdown="advice"
				budget={{
					chars: 6,
					loaded: 6,
					omitted: 0,
					shipped: 6,
					rules: 0,
					shared: 0,
					cutSection: undefined,
				}}
				shortening={{ onSuggest: () => {}, unavailable: undefined }}
			/>
		</MemoryRouter>,
	);
	expect(
		screen.getByRole("button", { name: "Suggest shortening" }),
	).toBeTruthy();
});
