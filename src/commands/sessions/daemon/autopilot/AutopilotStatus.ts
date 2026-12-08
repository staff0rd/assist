import type { UsageHold } from "../../../../shared/usageHold";
import type {
	AutopilotFailure,
	AutopilotFollowUp,
	AutopilotItem,
	AutopilotPredictions,
	AutopilotRun,
	AutopilotTick,
} from "./AutopilotRecord";

export type AutopilotStatus = {
	cwd: string;
	prompt: string;
	intervalMinutes: number;
	node: string | null;
	localNode: string;
	scheduledHere: boolean;
	paused: boolean;
	failure: AutopilotFailure | null;
	running: AutopilotRun | null;
	nextTickAt: string | null;
	/** The usage windows holding the due tick back; nextTickAt is then when they recover. */
	usageHold: UsageHold | null;
	followUp: AutopilotFollowUp | null;
	lastTick: AutopilotTick | null;
	/** Every recorded finished run, newest first, with what each started and its closing message. */
	runs: AutopilotTick[];
	/** Newest first; sessionId is the item's live run session, if any. */
	items: (AutopilotItem & { sessionId: string | null })[];
	/** The last poll of autopilot.predictionsCommand; absent when it is unset. */
	predictions?: AutopilotPredictions & { command: string };
};
