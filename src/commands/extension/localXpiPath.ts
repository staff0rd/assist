import { homedir } from "node:os";
import { join } from "node:path";

export function localXpiPath(): string {
	return join(homedir(), ".assist", "extension", "assist-extension.xpi");
}
