import chalk from "chalk";
import { isElementRef } from "../sessions/web/browser/isElementRef";
import { readUploadFile } from "./readUploadFile";
import { requestTab } from "./requestTab";

export async function browserUpload(
	path: string,
	ref: string | undefined,
	options: { url?: string; doing: string; server: string; browser?: string },
): Promise<void> {
	let file: ReturnType<typeof readUploadFile>;
	try {
		if (ref !== undefined && !isElementRef(ref))
			throw new Error(
				`${ref} is not a ref; pass a ref_N id from \`assist browser read\``,
			);
		file = readUploadFile(path);
	} catch (error) {
		console.error(chalk.red(`Error: ${(error as Error).message}`));
		process.exit(1);
	}
	const { size, ...content } = file;
	await requestTab(options, {
		op: "upload",
		url: options.url,
		doing: options.doing,
		ref,
		...content,
	});
	console.log(
		`attached ${file.name} (${file.mime || "unknown type"}, ${size} bytes)`,
	);
}
