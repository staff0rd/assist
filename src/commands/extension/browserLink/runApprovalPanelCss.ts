export const runApprovalPanelCss = `
.panel {
	position: fixed;
	right: 16px;
	bottom: 16px;
	z-index: 2147483647;
	width: min(560px, calc(100vw - 32px));
	max-height: calc(100vh - 32px);
	display: flex;
	flex-direction: column;
	gap: 8px;
	padding: 12px;
	box-sizing: border-box;
	border: 1px solid #d0d7de;
	border-radius: 8px;
	background: #fff;
	color: #1f2328;
	font: 14px/20px -apple-system, BlinkMacSystemFont, sans-serif;
	box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
}
pre {
	margin: 0;
	padding: 8px;
	overflow: auto;
	min-height: 48px;
	border-radius: 6px;
	background: #f6f8fa;
	font: 12px/18px ui-monospace, SFMono-Regular, Menlo, monospace;
	white-space: pre;
}
p { margin: 0; color: #59636e; font-size: 12px; line-height: 18px; overflow-wrap: anywhere; }
.actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.countdown { flex: 1 1 170px; color: #59636e; font-size: 12px; }
button { padding: 4px 12px; border-radius: 6px; border: 1px solid #d0d7de; font: inherit; cursor: pointer; background: #f6f8fa; color: inherit; }
button:hover { border-color: #59636e; }
button:focus-visible { outline: 2px solid #1976d2; outline-offset: 2px; }
button.run { background: #1f883d; border-color: #1f883d; color: #fff; }
button.run:hover { background: #1a7f37; }
.title { display: flex; align-items: center; gap: 8px; }
.title img { width: 20px; height: 20px; }
`;
