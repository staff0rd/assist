/** PowerShell that lets the Codex sandbox accounts read and write the pipe, leaving its other permissions alone. */
export function pipeGrantScript(
	pipePath: string,
	capabilitySids: string[],
): string {
	const name = pipePath.slice(String.raw`\\.\pipe`.length + 1);
	const sids = capabilitySids.map((sid) => `'${sid}'`).join(", ");
	// why: the group is qualified by machine so a domain group of the same name can never match
	return `
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$sids = @(${sids})
try {
	$group = New-Object System.Security.Principal.NTAccount($env:COMPUTERNAME, 'CodexSandboxUsers')
	$sids += $group.Translate([System.Security.Principal.SecurityIdentifier]).Value
} catch [System.Security.Principal.IdentityNotMappedException] {}
$rights = [System.IO.Pipes.PipeAccessRights]
$pipe = New-Object System.IO.Pipes.NamedPipeClientStream('.', '${name}', ($rights::ReadWrite -bor $rights::ReadPermissions -bor $rights::ChangePermissions), [System.IO.Pipes.PipeOptions]::None, [System.Security.Principal.TokenImpersonationLevel]::Anonymous, [System.IO.HandleInheritability]::None)
try {
	$pipe.Connect(5000)
	$acl = $pipe.GetAccessControl()
	foreach ($sid in $sids) {
		$identity = New-Object System.Security.Principal.SecurityIdentifier($sid)
		$acl.AddAccessRule((New-Object System.IO.Pipes.PipeAccessRule($identity, $rights::ReadWrite, 'Allow')))
	}
	$pipe.SetAccessControl($acl)
} finally {
	$pipe.Dispose()
}
`;
}
