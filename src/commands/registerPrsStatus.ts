import type { Command } from "commander";
import { internalCommand } from "../shared/internalCommand";
import { lazyAction } from "../shared/lazyAction";
import { parseSlackChannelId } from "./slack/parseSlackChannelId";

export function registerPrsStatus(prsCommand: Command): void {
	internalCommand(
		prsCommand
			.command("status <repo...>")
			.description(
				"Report every open pull request in each owner/repo, grouped by repo",
			)
			.option("--json", "Output as JSON")
			.action(lazyAction(() => import("./prs/prsStatus"), "prsStatus")),
		"/prs-status",
	);

	internalCommand(
		prsCommand
			.command("slack-channel")
			.description(
				"Print the Slack channel PRs are announced to (prs.slack, else slack.channel)",
			)
			.action(
				lazyAction(() => import("./prs/prsSlackChannel"), "prsSlackChannel"),
			),
		"/prs-slack",
	);

	internalCommand(
		prsCommand
			.command("announce <number>")
			.description(
				"Approve a PR's Slack announcement for /prs-slack to post: at once when the user already chose to announce that PR, otherwise from a preview",
			)
			.option(
				"--channel-id <id>",
				"The announce channel's Slack id, needed unless the configured channel is an id",
				parseSlackChannelId,
			)
			.action(lazyAction(() => import("./prs/prsAnnounce"), "prsAnnounce")),
		"/prs-slack",
	);
}
