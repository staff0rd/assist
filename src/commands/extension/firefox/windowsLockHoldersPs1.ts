import { quotePowershell } from "./quotePowershell";
import { restartManagerCs } from "./restartManagerCs";

/** Prints the id and program name of each process that has a file open. */
export const windowsLockHoldersPs1 = (file: string) => `
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
Add-Type @"${restartManagerCs}"@
foreach ($id in [AssistRestartManager]::Holders(${quotePowershell(file)})) {
    "$id $((Get-Process -Id $id).ProcessName)"
}
`;
