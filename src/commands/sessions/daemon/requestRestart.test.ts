import { createInterface } from "node:readline";
import { PassThrough } from "node:stream";
import { expect, it, vi } from "vitest";

const connection = vi.hoisted(() => ({ use: vi.fn() }));
vi.mock("./withDaemonConnection", () => ({
	withDaemonConnection: connection.use,
}));

import { requestRestart } from "./requestRestart";

it.each([
	[false, "restart"],
	[true, "start-over"],
])("asks the daemon to keep yolo (fresh=%s)", async (fresh, type) => {
	const input = new PassThrough();
	const write = vi.fn((line: string) => {
		const { requestId } = JSON.parse(line);
		input.write(
			`${JSON.stringify({ type: "restart-result", requestId, ok: true })}\n`,
		);
	});
	connection.use.mockImplementation((use) =>
		use({ write }, createInterface({ input })),
	);

	await expect(requestRestart("laptop:3", fresh)).resolves.toMatchObject({
		ok: true,
	});

	expect(JSON.parse(write.mock.calls[0][0])).toMatchObject({
		type,
		sessionId: "laptop:3",
		keepYolo: true,
	});
});
