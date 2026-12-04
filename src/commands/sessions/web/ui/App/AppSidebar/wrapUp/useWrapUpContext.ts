import { createContext, useContext } from "react";
import type { WrapUpRun } from "./useWrapUpRuns";

type WrapUpContextValue = {
	runs: Record<string, WrapUpRun>;
	start: (groupKey: string, sessionIds: string[], note: string) => void;
	end: (groupKey: string) => void;
	offlineNodes: ReadonlySet<string>;
};

export const WrapUpContext = createContext<WrapUpContextValue>({
	runs: {},
	start: () => {},
	end: () => {},
	offlineNodes: new Set(),
});

export function useWrapUpContext(): WrapUpContextValue {
	return useContext(WrapUpContext);
}
