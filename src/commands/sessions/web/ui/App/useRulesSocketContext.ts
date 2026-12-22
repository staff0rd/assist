import { createContext, useContext } from "react";
import type { RulesSocket } from "./RulesView/useRulesSessionActions";

export const RulesSocketContext = createContext<RulesSocket | null>(null);

export function useRulesSocketContext(): RulesSocket | null {
	return useContext(RulesSocketContext);
}
