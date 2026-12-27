import { browserLink } from "./browserLink";
import { createHeldRequests } from "./createHeldRequests";

const CLOSE_TIMEOUT_MS = 10_000;

export const heldRequests = createHeldRequests((id) => {
	console.log("browser link: closing a prompt that no command waits on");
	void browserLink
		.answerPrompt(id, "close", CLOSE_TIMEOUT_MS)
		.catch((error: Error) =>
			console.log(`browser link: could not close it: ${error.message}`),
		);
});
