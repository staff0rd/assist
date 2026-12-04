import { createContext, useContext } from "react";
import type { WrapUpRun } from "./useWrapUpRuns";

type WrapUpRuns = {
	runs: Record<string, WrapUpRun>;
	start: (groupKey: string, sessionIds: string[], note: string) => void;
	end: (groupKey: string) => void;
};

export const WrapUpContext = createContext<WrapUpRuns>({
	runs: {},
	start: () => {},
	end: () => {},
});

export function useWrapUpContext(): WrapUpRuns {
	return useContext(WrapUpContext);
}
