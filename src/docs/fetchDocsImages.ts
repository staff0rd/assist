import { docsPaths } from "./docsPaths";
import { syncDocsImages } from "./images/syncDocsImages";

export function fetchDocsImages(): void {
	try {
		syncDocsImages(docsPaths.repoRoot);
	} catch (error) {
		console.error((error as Error).message);
		process.exit(1);
	}
}

fetchDocsImages();
