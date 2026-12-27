import type { Command } from "commander";
import { lazyAction } from "../shared/lazyAction";
import { parseTopCount } from "./github/parseTopCount";

export function registerRedditImages(program: Command): void {
	const command = program
		.command("reddit-images")
		.description(
			"Full-quality images from public r/whatthefrockk posts, kept on this computer in ~/.assist/reddit-images",
		);

	command
		.command("read")
		.description(
			"Print the absolute paths of stored images, those no read has returned yet first. When fewer than --count of those are stored, first collects the missing ones from Reddit, signed out, through the agent browser (`assist browser open`), downloading at most 50 a day. If there are still too few, adds the images returned longest ago. Says on stderr how many are repeated or missing and why, and exits non-zero only when there are none to return. When Reddit or i.redd.it blocks a request, collection stays paused until `assist reddit-images resume`",
		)
		.option("--count <n>", "How many images to return", parseTopCount, 1)
		.option(
			"--json",
			"Print each image's path, size, source URL, post link and post title, and any shortfall of new images with its reason",
		)
		.action(
			lazyAction(
				() => import("./redditImages/redditImagesRead"),
				"redditImagesRead",
			),
		);

	command
		.command("status")
		.description(
			"Show how many images are stored, how many of those no read has returned yet, today's downloads against the daily limit, and any block that has paused collection. Makes no request and never collects",
		)
		.option(
			"--json",
			"Print the same as JSON, with a block's reason, URL and time in milliseconds",
		)
		.action(
			lazyAction(
				() => import("./redditImages/redditImagesStatus"),
				"redditImagesStatus",
			),
		);

	command
		.command("resume")
		.description(
			"Clear a recorded block, so that later reads may collect again. Collects nothing itself",
		)
		.action(
			lazyAction(
				() => import("./redditImages/redditImagesResume"),
				"redditImagesResume",
			),
		);
}
