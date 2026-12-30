import type { NewSessionHarness } from "../../usePrPane/useNewSessionSettings/useNewSessionHarness";
import type { NewSessionNode } from "../../usePrPane/useNewSessionSettings/useNewSessionNode";
import { NewSessionHarnessFallback } from "./NewSessionHarnessFallback";
import { NewSessionNodeError } from "./NewSessionNodeError";

/** The lines above the buttons about where, and on what, the session starts. */
export function NewSessionNotices({
	node,
	harness,
}: {
	node: NewSessionNode | undefined;
	harness: NewSessionHarness | undefined;
}) {
	return (
		<>
			<NewSessionNodeError node={node} />
			<NewSessionHarnessFallback harness={harness} />
		</>
	);
}
