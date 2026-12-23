// @vitest-environment jsdom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderWithTheme } from "../../../../../../../../../../../test/renderWithTheme";
import { NewSessionSwitches } from "./NewSessionSwitches";

describe("NewSessionSwitches", () => {
	afterEach(cleanup);

	it("spaces the toggles with a 16px gap under the app theme", () => {
		renderWithTheme(
			<NewSessionSwitches
				settings={{ autoStart: true, yolo: false }}
				onChange={vi.fn()}
			/>,
			{ mode: "dark" },
		);
		const row = screen.getByText("Auto start").closest("label")
			?.parentElement as HTMLElement;

		expect(row.contains(screen.getByText("Yolo"))).toBe(true);
		expect(getComputedStyle(row).display).toBe("flex");
		expect(getComputedStyle(row).gap).toBe("16px");
	});
});
