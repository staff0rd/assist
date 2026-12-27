import { docsPaths } from "./docsPaths";
import { publishCapturedImages } from "./images/publishCapturedImages";

export async function publishDocsImages(): Promise<void> {
	try {
		await publishCapturedImages(docsPaths.repoRoot);
	} catch (error) {
		console.error((error as Error).message);
		process.exit(1);
	}
}

void publishDocsImages();
