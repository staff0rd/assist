import { requestBrowser } from "./requestBrowser";

const NO_BROWSER_STATUS = 503;

export async function browserConnection(
	server: string,
): Promise<"ready" | "no tab" | "none"> {
	try {
		const reply = await requestBrowser({ server }, { op: "status" });
		return reply.ok ? "ready" : "no tab";
	} catch (error) {
		if ((error as { status?: number }).status === NO_BROWSER_STATUS)
			return "none";
		throw error;
	}
}
