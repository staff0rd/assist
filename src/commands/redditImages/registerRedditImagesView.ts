import type { Command } from "commander";

export function registerRedditImagesView(command: Command): void {
	command
		.command("view")
		.description(
			"Serve a gallery of the stored images, grouped by post, until Ctrl-C, and print a link to it. With Tailscale running, only devices your tailnet allows to reach this computer can open the page; otherwise only this computer can, and the reason is printed. Never collects, never contacts Reddit and never marks an image as returned by a read",
		)
		.option("-p, --port <number>", "Port to listen on", "8724")
		.option("--no-open", "Print the link without opening it in a browser")
		.action(async (options: { port: string }, view: Command) =>
			(await import("./redditImagesView")).redditImagesView({
				port: options.port,
				open: view.optsWithGlobals().open,
			}),
		);
}
