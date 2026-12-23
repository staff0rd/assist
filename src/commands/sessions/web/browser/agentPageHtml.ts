export function agentPageHtml(): string {
	return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Agent browser</title>
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<style>
  :root { color-scheme: dark light; }
  body { font: 16px/1.5 system-ui, sans-serif; max-width: 36rem; margin: 20vh auto; padding: 0 1rem; }
</style>
</head>
<body>
<h1>Agent browser</h1>
<p>This Firefox profile is kept for agents using <code>assist browser</code>. Sign-ins and site permissions you give here are kept for next time.</p>
</body>
</html>`;
}
