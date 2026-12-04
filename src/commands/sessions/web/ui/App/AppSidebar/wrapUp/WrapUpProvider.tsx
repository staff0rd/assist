import type { ReactNode } from "react";
import { WrapUpContext } from "./useWrapUpContext";
import { useWrapUpRuns } from "./useWrapUpRuns";

export function WrapUpProvider({
	send,
	children,
}: {
	send: (sessionIds: string[], note: string) => void;
	children: ReactNode;
}) {
	const runs = useWrapUpRuns(send);
	return (
		<WrapUpContext.Provider value={runs}>{children}</WrapUpContext.Provider>
	);
}
