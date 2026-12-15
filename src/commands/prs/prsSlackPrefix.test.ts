import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadConfig } from "../../shared/loadConfig";
import type * as loadConfigMockModule from "../../test/mocks/loadConfigMock";
import { makeAssistConfig } from "../../test/mothers/makeAssistConfig";
import { prsSlackPrefix } from "./prsSlackPrefix";

vi.mock("../../shared/loadConfig", async () =>
	(
		await vi.importActual<typeof loadConfigMockModule>(
			"../../test/mocks/loadConfigMock",
		)
	).loadConfigMock(),
);

const mockLoadConfig = vi.mocked(loadConfig);
const mockLog = vi.spyOn(console, "log").mockImplementation(() => {});

beforeEach(() => {
	vi.clearAllMocks();
});

describe("prsSlackPrefix", () => {
	it("prints an empty line when prs.slackPrefix is unset", () => {
		mockLoadConfig.mockReturnValue(makeAssistConfig());

		prsSlackPrefix("MakerXStudio/verify");

		expect(mockLog).toHaveBeenCalledWith("");
	});

	it("prints the backticked repo when prs.slackPrefix is true", () => {
		mockLoadConfig.mockReturnValue(
			makeAssistConfig({ prs: { slackPrefix: true } }),
		);

		prsSlackPrefix("MakerXStudio/verify");

		expect(mockLog).toHaveBeenCalledWith("`MakerXStudio/verify`");
	});
});
