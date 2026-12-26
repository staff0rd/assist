import type { OpRunner } from "../signin/createOpRunner";

/** The ID of the 1Password item with this name or ID, without revealing its values. */
export async function loginItemId(op: OpRunner, item: string): Promise<string> {
	const { id } = JSON.parse(
		await op(["item", "get", item, "--format", "json"]),
	) as { id: string };
	return id;
}
