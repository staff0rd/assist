const SETTINGS_PANE =
	"x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility";

/** macOS won't let assist move windows until the user allows the program that started it. */
export class MissingAccessibilityError extends Error {
	override name = "MissingAccessibilityError";

	constructor({ name, path }: { name: string; path: string }) {
		const app = /^.*?\.app(?=\/)/.exec(path)?.[0] ?? path;
		const program = name || app || "the program that started the web server";
		const sentences = [
			"Agent windows are not tiled: macOS needs the Accessibility permission to move windows.",
			`Allow ${program} at ${SETTINGS_PANE}`,
			...(app ? [`(if it isn't listed, add ${app} with the + button)`] : []),
		];
		super(sentences.join(" "));
	}
}
