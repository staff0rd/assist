import { deferredRunEnv } from "../sessions/shared/deferredRunEnv";

/** Whether this is the daemon's own run of a command, whose output reaches the agent when it ends. */
export const inDeferredRun = (): boolean => process.env[deferredRunEnv] === "1";
