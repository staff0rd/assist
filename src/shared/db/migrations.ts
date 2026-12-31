import type { Migration } from "./migrations/Migration";
import { migration0001Baseline } from "./migrations/migration0001Baseline";
import { migration0002UsagePeaksContext } from "./migrations/migration0002UsagePeaksContext";
import { migration0003PhaseCycleContext } from "./migrations/migration0003PhaseCycleContext";
import { migration0004DropUsagePeaksContext } from "./migrations/migration0004DropUsagePeaksContext";
import { migration0005PhaseSessions } from "./migrations/migration0005PhaseSessions";
import { migration0006BackfillPhaseSessions } from "./migrations/migration0006BackfillPhaseSessions";
import { migration0007GithubIssue } from "./migrations/migration0007GithubIssue";
import { migration0008RepoConfigs } from "./migrations/migration0008RepoConfigs";
import { migration0009InboxMessages } from "./migrations/migration0009InboxMessages";
import { migration0010UserConfig } from "./migrations/migration0010UserConfig";
import { migration0011JobRuns } from "./migrations/migration0011JobRuns";
import { migration0012PhaseDependsOn } from "./migrations/migration0012PhaseDependsOn";
import { migration0013PhaseRunState } from "./migrations/migration0013PhaseRunState";
import { migration0014MergeJitteredCycles } from "./migrations/migration0014MergeJitteredCycles";
import { migration0015FoldLastManualChecks } from "./migrations/migration0015FoldLastManualChecks";
import { migration0016WindowUsageMessages } from "./migrations/migration0016WindowUsageMessages";
import { migration0017UsagePeaksCacheTokens } from "./migrations/migration0017UsagePeaksCacheTokens";
import { migration0018ResetMixedInputCycles } from "./migrations/migration0018ResetMixedInputCycles";
import { migration0019IdleCompactions } from "./migrations/migration0019IdleCompactions";
import { migration0020ItemManualChecks } from "./migrations/migration0020ItemManualChecks";
import { migration0021PhaseUsageCacheTokens } from "./migrations/migration0021PhaseUsageCacheTokens";
import { migration0022PhaseUsageCost } from "./migrations/migration0022PhaseUsageCost";

export const migrations: readonly Migration[] = [
	migration0001Baseline,
	migration0002UsagePeaksContext,
	migration0003PhaseCycleContext,
	migration0004DropUsagePeaksContext,
	migration0005PhaseSessions,
	migration0006BackfillPhaseSessions,
	migration0007GithubIssue,
	migration0008RepoConfigs,
	migration0009InboxMessages,
	migration0010UserConfig,
	migration0011JobRuns,
	migration0012PhaseDependsOn,
	migration0013PhaseRunState,
	migration0014MergeJitteredCycles,
	migration0015FoldLastManualChecks,
	migration0016WindowUsageMessages,
	migration0017UsagePeaksCacheTokens,
	migration0018ResetMixedInputCycles,
	migration0019IdleCompactions,
	migration0020ItemManualChecks,
	migration0021PhaseUsageCacheTokens,
	migration0022PhaseUsageCost,
];

export const latestMigrationId: number = migrations.reduce(
	(max, m) => Math.max(max, m.id),
	0,
);
