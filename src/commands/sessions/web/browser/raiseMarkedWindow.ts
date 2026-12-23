import { raiseWindowPs1 } from "./raiseWindowPs1";
import { runWindowScript } from "./windowTiles/runWindowScript";

const RAISE_TIMEOUT_MS = 4_000;

export async function raiseMarkedWindow(marker: string): Promise<void> {
	const answer = await runWindowScript(
		raiseWindowPs1(marker),
		RAISE_TIMEOUT_MS,
	);
	if (answer !== "raised")
		throw new Error(answer || "PowerShell gave no answer");
}
