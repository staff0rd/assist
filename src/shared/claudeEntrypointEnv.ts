/* why: claude labels headless runs `sdk-ts` or `sdk-cli`, and those labels use
 * up plan limits faster than the same work elsewhere (anthropics/claude-code#97074).
 * Always overwrite, since a run started inside another claude inherits its label. */
export const claudeEntrypointEnv = { CLAUDE_CODE_ENTRYPOINT: "assist" };
