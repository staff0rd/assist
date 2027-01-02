import { createFallbackHandler } from "../../../shared/createFallbackHandler";
import { createHtmlHandler, type Handler } from "../../../shared/web";
import { getBacklogSummary } from "../../backlog/web/getBacklogSummary";
import { getDocsRefresh } from "../../backlog/web/getDocsRefresh";
import { postDocsRefresh } from "../../backlog/web/postDocsRefresh";
import { getCloneBaseRepos } from "../../backlog/web/getCloneBaseRepos";
import { getRepoLocation } from "../../backlog/web/getRepoLocation";
import { postItem } from "../../backlog/web/postItem";
import { postNoteSession } from "../../backlog/web/postNoteSession";
import { listItems } from "../../backlog/web/shared";
import { localXpiRoute } from "../shared/localXpiRoute";
import {
	AGENT_CLAIM_PAGE,
	CONNECTED_BROWSERS_PATH,
	ANSWER_PROMPT_PATH,
	RAISE_PROMPT_PATH,
	RESUME_REQUEST_PATH,
	START_AGENT_FIREFOX_PATH,
	SUBMIT_SIGNIN_PATH,
} from "../../extension/browserLink/types";
import { WINDOW_MARKER_PAGE } from "../../extension/browserLink/windowMarker";
import { agentPageHtml } from "./browser/agentPageHtml";
import { connectedBrowsers } from "./browser/connectedBrowsers";
import { startAgentFirefox } from "./browser/startAgentFirefox";
import { browserRelay } from "./browser/browserRelay";
import { resumeBrowserRequest } from "./browser/resumeBrowserRequest";
import { answerBrowserPrompt } from "./browser/answerBrowserPrompt";
import { submitBrowserSignin } from "./browser/submitBrowserSignin";
import { listOnePasswordLogins } from "./browser/onePassword/listOnePasswordLogins";
import { offerOnePassword } from "./browser/onePassword/offerOnePassword";
import { signInWithOnePassword } from "./browser/onePassword/signInWithOnePassword";
import { onePasswordPaths } from "../shared/onePasswordPaths";
import { raiseBrowserPrompt } from "./browser/raiseBrowserPrompt";
import { clientErrors } from "./clientErrors/clientErrors";
import { clientTimings } from "./clientTimings/clientTimings";
import { connectMobile } from "./connectMobile";
import { getCpu } from "./cpu/getCpu";
import { daemonLogTail } from "./daemonLogTail";
import { diff } from "./diff";
import { diffScopes } from "./diffScopes";
import { docsFeedback } from "./docsFeedback/docsFeedback";
import { fileContent } from "./fileContent";
import { getClones } from "./fromGithub/getClones";
import { reviewFromGithub } from "./fromGithub/reviewFromGithub";
import { sessionFromGithub } from "./fromGithub/sessionFromGithub";
import { sessionFromGithubPreflight } from "./fromGithub/sessionFromGithubPreflight";
import { sessionFromLink } from "./fromGithub/sessionFromLink";
import { getBackupStatus } from "./getBackupStatus";
import { getBackups } from "./getBackups";
import { getConfig } from "./getConfig";
import { getHtml } from "./getHtml";
import { handleServerRuns } from "./handleServerRuns";
import { getReviewSynthesis } from "./getReviewSynthesis";
import { sessionPins } from "./sessionPins";
import { githubAttachment } from "./githubAttachment";
import { githubFileContent } from "./githubFileContent";
import { githubUrl } from "./githubUrl";
import { gitStatus } from "./gitStatus";
import { handleDynamicRoute } from "./handleDynamicRoute";
import { harnessCapabilities } from "./harnessCapabilities";
import { health } from "./health";
import { historySearch } from "./historySearch";
import { autopilotConfigured } from "./autopilot/autopilotConfigured";
import { autopilotStatus } from "./autopilot/autopilotStatus";
import { listAutopilotRepos } from "./autopilot/listAutopilotRepos";
import { controlAutopilot } from "./autopilot/controlAutopilot";
import { inboxStatus } from "./inbox/inboxStatus";
import { listInbox } from "./inbox/listInbox";
import { scanInbox } from "./inbox/scanInbox";
import { hotkeyBindings } from "./hotkeyBindings";
import { jiraSite } from "./jiraSite";
import { linkStatus } from "./linkStatus/linkStatus";
import { listFiles } from "./listFiles";
import { listNewsItems } from "./listNewsItems";
import { newsNavConfig } from "./newsNavConfig";
import { nextItems } from "./next/nextItems";
import { nextPickup } from "./next/nextPickup";
import { getAdvicePayload } from "./getAdvicePayload";
import { getRuleScopes } from "./getRuleScopes";
import { getRuleChanges } from "./ruleChanges/getRuleChanges";
import { postRuleChange } from "./ruleChanges/postRuleChange";
import { postRuleChangeDecision } from "./ruleChanges/postRuleChangeDecision";
import { listScopedRules } from "./listScopedRules";
import { slashCommands } from "./slashCommands/slashCommands";
import { listUsageHistory } from "./listUsageHistory";
import { listUsageItems } from "./listUsageItems";
import { listUsageJobs } from "./listUsageJobs";
import { openInCode } from "./openInCode";
import { prList } from "./prList";
import { previewImage } from "./previewImage";
import { prStatus } from "./prStatus";
import { highLevelProgressApiPath } from "../../review/highLevel/progressStore/highLevelProgressApiPath";
import { getHighLevelProgress } from "./highLevelProgress/getHighLevelProgress";
import { postHighLevelProgress } from "./highLevelProgress/postHighLevelProgress";
import { reopenHighLevelReview } from "./reopenHighLevelReview";
import { releasesCompare } from "./releases/releasesCompare";
import { releasesConfigured } from "./releases/releasesConfigured";
import { releasesState } from "./releases/releasesState";
import { restartWeb } from "./restartWeb";
import { revertDiffFile } from "./revertDiffFile";
import { selfUpdate } from "./selfUpdate";
import { revertDiffPaths } from "./revertDiffPaths";
import { newSessionDefaults } from "./newSessionDefaults";
import { nodeDoctor } from "./nodeDoctor";
import { postNodeLink } from "./nodes/postNodeLink";
import { postRefineClose } from "./postRefineClose";
import { postRefineCreate } from "./postRefineCreate";
import { postRefineDiff } from "./postRefineDiff";
import { postRefineEvent } from "./postRefineEvent";
import { postRefineOrder } from "./postRefineOrder";
import { postRefinePush } from "./postRefinePush";
import { refineApiPaths } from "../../github/issue/refine/refineApiPaths";
import { postNodeProbe } from "./nodes/postNodeProbe";
import { postNodeUnlink } from "./nodes/postNodeUnlink";
import { postTestflightTester } from "./postTestflightTester";
import { setConfig } from "./setConfig";
import { testflightTesters } from "./testflightTesters";
import { unsetConfig } from "./unsetConfig";
import { localExtensionXpi } from "./updates/localExtensionXpi";
import { updates } from "./updates/updates";
import { updatesControl } from "./updates/updatesControl";
import { updateHistory } from "./updates/updateHistory";
import { linkUpdateStatus } from "./updates/linkUpdateStatus";
import { restartWebViaLink } from "./updates/restartWebViaLink";
import { branchStart } from "./branchStart";
import {
	BRANCH_START_PATH,
	LINK_UPDATE_STATUS_PATH,
	RESTART_WEB_VIA_LINK_PATH,
} from "../shared/viaDaemonLinkPaths";
import { uploadPrImage } from "./uploadPrImage";
import { writeFileContent } from "./writeFileContent";
import { staticRoutes } from "./staticRoutes";

const htmlHandler = createHtmlHandler(getHtml);

const routes: Record<string, Handler> = {
	"GET /": htmlHandler,
	...staticRoutes,
	"GET /api/health": health,
	"GET /api/connect-mobile": connectMobile,
	"GET /api/daemon-log": daemonLogTail,
	"GET /api/items": listItems,
	"POST /api/items": postItem,
	"GET /api/clone-base-repos": getCloneBaseRepos,
	"POST /api/note-session": postNoteSession,
	"GET /api/backlog/summary": getBacklogSummary,
	"GET /api/backlog/docs-refresh": getDocsRefresh,
	"POST /api/backlog/docs-refresh": postDocsRefresh,
	"GET /api/repo-location": getRepoLocation,
	[`GET ${BRANCH_START_PATH}`]: branchStart,
	"POST /api/sessions/from-github": sessionFromGithub,
	"OPTIONS /api/sessions/from-github": sessionFromGithubPreflight,
	"POST /api/sessions/from-link": sessionFromLink,
	"OPTIONS /api/sessions/from-link": sessionFromGithubPreflight,
	"GET /api/clones": getClones,
	"POST /api/sessions/review-from-github": reviewFromGithub,
	"OPTIONS /api/sessions/review-from-github": sessionFromGithubPreflight,
	"POST /api/sessions/docs-feedback": docsFeedback,
	"POST /api/sessions/reopen-high-level-review": reopenHighLevelReview,
	[`GET ${highLevelProgressApiPath}`]: getHighLevelProgress,
	[`POST ${highLevelProgressApiPath}`]: postHighLevelProgress,
	[`POST ${refineApiPaths.diff}`]: postRefineDiff,
	[`POST ${refineApiPaths.push}`]: postRefinePush,
	[`POST ${refineApiPaths.event}`]: postRefineEvent,
	[`POST ${refineApiPaths.create}`]: postRefineCreate,
	[`POST ${refineApiPaths.close}`]: postRefineClose,
	[`POST ${refineApiPaths.order}`]: postRefineOrder,
	"OPTIONS /api/sessions/docs-feedback": sessionFromGithubPreflight,
	"POST /api/link-status": linkStatus,
	"OPTIONS /api/link-status": sessionFromGithubPreflight,
	"POST /api/browser": browserRelay,
	[`POST ${RAISE_PROMPT_PATH}`]: raiseBrowserPrompt,
	[`POST ${RESUME_REQUEST_PATH}`]: resumeBrowserRequest,
	[`POST ${ANSWER_PROMPT_PATH}`]: answerBrowserPrompt,
	[`POST ${SUBMIT_SIGNIN_PATH}`]: submitBrowserSignin,
	[`GET ${onePasswordPaths.offer}`]: offerOnePassword,
	[`POST ${onePasswordPaths.logins}`]: listOnePasswordLogins,
	[`POST ${onePasswordPaths.signin}`]: signInWithOnePassword,
	[`POST ${START_AGENT_FIREFOX_PATH}`]: startAgentFirefox,
	[`GET ${CONNECTED_BROWSERS_PATH}`]: connectedBrowsers,
	[`GET ${AGENT_CLAIM_PAGE}`]: createHtmlHandler(agentPageHtml),
	[`GET ${WINDOW_MARKER_PAGE}`]: createHtmlHandler(agentPageHtml),
	"POST /api/client-errors": clientErrors,
	"POST /api/client-timings": clientTimings,
	"POST /api/open-in-code": openInCode,
	"POST /api/pr-preview/upload-image": uploadPrImage,
	"GET /api/pr-preview/image": previewImage,
	"POST /api/restart": restartWeb,
	"GET /api/node-doctor": nodeDoctor,
	"POST /api/nodes/probe": postNodeProbe,
	"POST /api/nodes/link": postNodeLink,
	"POST /api/nodes/unlink": postNodeUnlink,
	"POST /api/self-update": selfUpdate,
	"GET /api/github-url": githubUrl,
	"GET /api/github-file": githubFileContent,
	"GET /api/github-attachment": githubAttachment,
	"GET /api/cpu": getCpu,
	"GET /api/git-status": gitStatus,
	"GET /api/diff": diff,
	"GET /api/diff-scopes": diffScopes,
	"POST /api/diff/revert": revertDiffFile,
	"POST /api/diff/revert-all": revertDiffPaths,
	"GET /api/file": fileContent,
	"POST /api/file": writeFileContent,
	"GET /api/files": listFiles,
	"GET /api/history/search": historySearch,
	"GET /api/rules": listScopedRules,
	"GET /api/rules/scopes": getRuleScopes,
	"GET /api/rules/payload": getAdvicePayload,
	"GET /api/rules/changes": getRuleChanges,
	"POST /api/rules/changes": postRuleChange,
	"POST /api/rules/changes/decide": postRuleChangeDecision,
	"GET /api/slash-commands": slashCommands,
	"GET /api/jira-site": jiraSite,
	"GET /api/harness": harnessCapabilities,
	"GET /api/hotkeys": hotkeyBindings,
	"GET /api/new-session-defaults": newSessionDefaults,
	"GET /api/session-pins": sessionPins,
	"GET /api/pr-status": prStatus,
	"GET /api/server-runs": handleServerRuns,
	"GET /api/pr-list": prList,
	"GET /api/next": nextItems,
	"POST /api/next/pickup": nextPickup,
	"GET /api/inbox": listInbox,
	"GET /api/inbox/status": inboxStatus,
	"POST /api/inbox/scan": scanInbox,
	"GET /api/autopilot/configured": autopilotConfigured,
	"GET /api/autopilot/status": autopilotStatus,
	"GET /api/autopilot/repos": listAutopilotRepos,
	"POST /api/autopilot/control": controlAutopilot,
	"GET /api/news/items": listNewsItems,
	"GET /api/news/nav": newsNavConfig,
	"GET /api/releases/state": releasesState,
	"GET /api/releases/configured": releasesConfigured,
	"GET /api/releases/compare": releasesCompare,
	"GET /api/usage/history": listUsageHistory,
	"GET /api/usage/items": listUsageItems,
	"GET /api/usage/jobs": listUsageJobs,
	"GET /api/backups/list": getBackups,
	"GET /api/backups/status": getBackupStatus,
	"GET /api/config": getConfig,
	"POST /api/config/set": setConfig,
	"POST /api/config/unset": unsetConfig,
	"GET /api/review/synthesis": getReviewSynthesis,
	"GET /api/testflight/testers": testflightTesters,
	"POST /api/testflight/testers": postTestflightTester,
	"GET /api/updates": updates,
	[`GET ${localXpiRoute}`]: localExtensionXpi,
	"POST /api/updates/control": updatesControl,
	"GET /api/updates/history": updateHistory,
	[`GET ${LINK_UPDATE_STATUS_PATH}`]: linkUpdateStatus,
	[`POST ${RESTART_WEB_VIA_LINK_PATH}`]: restartWebViaLink,
};

export const handleRequest = createFallbackHandler(
	routes,
	htmlHandler,
	handleDynamicRoute,
);
