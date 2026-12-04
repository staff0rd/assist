import { closeSession } from "../closeSession";
import { failWith } from "../previews/failWith";

export async function wrapUpDone(
	options: { item?: string[] } = {},
): Promise<void> {
	if (options.item?.length) {
		failWith(
			new Error(
				"A done verdict takes no --item. If anything is left, run `assist sessions wrap-up leftovers --item ...` instead.",
			),
		);
		return;
	}
	await closeSession();
}
