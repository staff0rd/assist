import { findCurrentPr } from "./shared";

export function findOpenPr(): ReturnType<typeof findCurrentPr> {
	const pr = findCurrentPr();
	if (pr === null || pr.state === "OPEN") return pr;
	console.error(
		`Error: This branch's pull request #${pr.number} is already ${pr.state.toLowerCase()}. Move the work to a new branch (e.g. 'assist branch') and raise the PR from there.`,
	);
	process.exit(1);
}
