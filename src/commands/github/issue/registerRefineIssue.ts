import type { Command } from "commander";
import { internalCommand } from "../../../shared/internalCommand";
import { lazyAction } from "../../../shared/lazyAction";

export function registerRefineIssue(issueCommand: Command): void {
	const refineCommand = issueCommand
		.command("refine")
		.description(
			"Refine a set of stories (usually an epic's) criterion by criterion in one live preview pane",
		)
		.requiredOption(
			"--json <file|->",
			"Stories JSON ({epic?: {repo, number}, stories: [{repo, number, title, narrative?: {asA, iWant, soThat}, criteria: [..], flags?: [{criterion, reason, fixes: [{label, criteria: [..]}]}]}]}), or - for stdin",
		)
		.addHelpText(
			"after",
			"\nOpens every story in one preview pane, listed in the epic's sub-issue order and opened on the first story whose title, narrative or criteria differ from GitHub.\nEach criterion is marked Good or Needs work, and edits and verdicts are kept in the browser across reloads. Push to GitHub appears on any story whose title, narrative or criteria differ from what was last pushed, whatever its verdicts, so work in progress can be saved to GitHub. It shows the exact change to the issue body as a diff and writes only when that diff is approved. A push changes only the title, the As a / I want / so that values and the ## Acceptance criteria list, rewritten as a numbered list (1., 2., …) with no checkboxes and spliced into the body as it is on GitHub at push time; every other byte is written back unchanged. If the body changed on GitHub after the pane opened, the push is refused and the pane shows what changed. Omit narrative for a story whose body has none. A flag marks a weak criterion (numbered from 1) with its reason and suggested fixes; a fix with one criterion rewrites it, several split it, and none removes it. Using a fix replaces the criterion in the pane and can be undone.\nIn the pane a criterion can be added, or moved to another story or a new one; Add story adds a story, and Create on GitHub creates it as a sub-issue of the epic after showing its body. Remove story marks a story to close, and only Close closes it as not planned and takes it off the epic. ▲/▼ reorder the stories, and Save order writes the new sub-issue order to the epic. Nothing else in the pane writes to GitHub.\nEach verdict, Needs work note, in-place edit, chosen or undone fix, moved criterion, added or removed story and reorder is sent to this session as a message the moment it happens, while the pane stays open; answer a criterion in the pane with assist github issue refine-reply.\nClose ends the pane and prints one line saying it was closed. Done prints one line per story that was pushed, created, closed or marked to close, or has a Needs work criterion, listing only the Needs work criteria by number; stories with no change and no Needs work are omitted, since every verdict was already sent live.\nOnly runs in an assist session; elsewhere it refuses without writing anything.",
		)
		.action(lazyAction(() => import("./refineIssue"), "refineIssue"));
	internalCommand(refineCommand, "/github");
}
