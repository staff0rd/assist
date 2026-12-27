import { join } from "node:path";
import { getStoreDir } from "../../shared/loadJson";

export function imagesDir(): string {
	return join(getStoreDir(), "reddit-images");
}
