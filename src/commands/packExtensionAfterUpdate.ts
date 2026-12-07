import { execFileSync } from "node:child_process";
import { detectPlatform } from "../lib/detectPlatform";

export function packExtensionAfterUpdate(): void {
	if (detectPlatform() === "wsl") return;
	try {
		execFileSync(process.execPath, [process.argv[1], "extension"], {
			stdio: "inherit",
		});
	} catch (error) {
		console.error(
			`Failed to pack the browser extension: ${
				error instanceof Error ? error.message : String(error)
			}`,
		);
		console.error("Run `assist extension` to pack it.");
	}
}
