import type { Command } from "commander";
import { lazyAction } from "../shared/lazyAction";
import { parseTopCount } from "./github/parseTopCount";
import { DEFAULT_MIN_SIZE } from "./redditImages/constants";
import { registerRedditImagesView } from "./redditImages/registerRedditImagesView";

export function registerRedditImages(program: Command): void {
	const command = program
		.command("reddit-images")
		.description(
			"Full-quality images from public r/whatthefrockk posts, kept on this computer in ~/.assist/reddit-images",
		);

	command
		.command("read")
		.description(
			"Print the absolute paths of stored images, those no read has returned yet first. When fewer than --count of those are stored at --min-size or larger, first collects the missing ones from Reddit, signed out, through the agent browser (`assist browser open`), downloading at most 50 a day. If there are still too few, adds the images returned longest ago. Says on stderr how many are repeated or missing and why. Exits 0 when no collection was needed, the feed was checked or a configured limit was reached, even with no image that is new or none at all; exits 1 when collection failed or is paused, even though stored images are still returned. When a person must act, such as at an interactive check, a block or a signed-in session, collection stays paused until `assist reddit-images resume`; other failures are retried by the next read that needs images. A page that fails or pauses collection is captured first when screenshots are already allowed in the agent browser; a read never asks for that",
		)
		.option("--count <n>", "How many images to return", parseTopCount, 1)
		.option(
			"--min-size <pixels>",
			"Return only images whose short side is at least this many pixels; applies to this read only",
			parseTopCount,
			DEFAULT_MIN_SIZE,
		)
		.option(
			"--json",
			"Print each image's path, size, source URL, post link and post title, any shortfall of new images with its reason and any page failure, including its `screenshot` path or why there is none, and `collection`: its `outcome` (cached: enough were stored, nothing requested; completed: signed-out feed checked; limited: daily or page limit reached; failed; or paused: nothing requested), `reasonCode`, `interventionRequired` and `nextAction` (null when there is none)",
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
			`Show how many images of at least ${DEFAULT_MIN_SIZE} pixels on the short side are stored, how many of those no read has returned yet, how many smaller ones are stored, today's downloads against the daily limit, the latest page failure with its evidence, next action and the path of its screenshot, and any block that has paused collection, with the screenshot of the page that caused it. When there is no screenshot, says why, and how to allow them once if they were not allowed. Screenshots are kept in ~/.assist/reddit-images, readable only by you, for the latest failure and an active pause, and can show an account name. Makes no request and never collects`,
		)
		.option(
			"--json",
			"Print the same as JSON, with a block's reason code, reason, URL, time in milliseconds, `failure` when a page caused it, and `screenshot`, and the latest page failure as `lastFailure`, whose `at` equals the block's when it caused the pause. Each `screenshot` has a `path`, or null with why as `missing` and, when they were not allowed, the command that asks for them as `allowCommand`",
		)
		.action(
			lazyAction(
				() => import("./redditImages/redditImagesStatus"),
				"redditImagesStatus",
			),
		);

	registerRedditImagesView(command);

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
