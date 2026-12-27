import { restartManagerCs } from "./restartManagerCs";

/** Closes one Firefox process, all its windows at once, and prints `closed` when it has ended. */
// why: closing its windows one by one would have Firefox reopen only the last of them
export const quitWindowsProcessPs1 = (pid: number, timeoutMs: number) => `
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
Add-Type @"${restartManagerCs}"@
$firefox = Get-Process -Id ${pid} -ErrorAction SilentlyContinue
if (-not $firefox) { 'closed'; exit }
if ($firefox.ProcessName -ne 'firefox') { 'not Firefox'; exit }
try { [AssistRestartManager]::Quit(${pid}, $firefox.StartTime.ToFileTimeUtc()) } catch { }
if ($firefox.WaitForExit(${timeoutMs})) { 'closed' } else { 'open' }
`;
