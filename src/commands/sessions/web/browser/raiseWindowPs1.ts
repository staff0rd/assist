export const raiseWindowPs1 = (marker: string) => `
$ProgressPreference = 'SilentlyContinue'
Add-Type @"
using System;
using System.Runtime.InteropServices;
using System.Text;
public class AssistRaise {
    delegate bool EnumProc(IntPtr hWnd, IntPtr lParam);

    [DllImport("user32.dll")]
    static extern bool EnumWindows(EnumProc callback, IntPtr lParam);

    [DllImport("user32.dll")]
    static extern bool IsWindowVisible(IntPtr hWnd);

    [DllImport("user32.dll")]
    static extern bool IsIconic(IntPtr hWnd);

    [DllImport("user32.dll")]
    static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);

    [DllImport("user32.dll")]
    static extern int GetWindowLong(IntPtr hWnd, int nIndex);

    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    static extern int GetClassName(IntPtr hWnd, StringBuilder text, int max);

    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    static extern int GetWindowText(IntPtr hWnd, StringBuilder text, int max);

    [DllImport("user32.dll")]
    static extern bool SetWindowPos(
        IntPtr hWnd, IntPtr after, int x, int y, int cx, int cy, uint flags);

    public static IntPtr Find(string marker) {
        IntPtr found = IntPtr.Zero;
        EnumWindows((hWnd, lParam) => {
            if (!IsWindowVisible(hWnd)) return true;
            var text = new StringBuilder(256);
            GetClassName(hWnd, text, text.Capacity);
            // the permission prompt is a popup, which Firefox gives the dialog class
            if (text.ToString() != "MozillaWindowClass"
                && text.ToString() != "MozillaDialogClass") return true;
            GetWindowText(hWnd, text, text.Capacity);
            // Firefox puts "Extension: (assist) - " before the marker on the permission prompt
            if (!text.ToString().Contains(marker)) return true;
            found = hWnd;
            return false;
        }, IntPtr.Zero);
        return found;
    }

    public static bool Raise(IntPtr hWnd) {
        if (IsIconic(hWnd)) ShowWindow(hWnd, 4); // SW_SHOWNOACTIVATE
        if ((GetWindowLong(hWnd, -20) & 8) != 0) return true; // WS_EX_TOPMOST
        uint flags = 0x0001 | 0x0002 | 0x0010; // SWP_NOSIZE | SWP_NOMOVE | SWP_NOACTIVATE
        // Windows ignores HWND_TOP from a background process, so go topmost and back
        return SetWindowPos(hWnd, new IntPtr(-1), 0, 0, 0, 0, flags)
            && SetWindowPos(hWnd, new IntPtr(-2), 0, 0, 0, 0, flags);
    }
}
"@

$hwnd = [IntPtr]::Zero
for ($i = 0; $i -lt 30 -and $hwnd -eq [IntPtr]::Zero; $i++) {
    if ($i -gt 0) { Start-Sleep -Milliseconds 50 }
    $hwnd = [AssistRaise]::Find('${marker}')
}
if ($hwnd -eq [IntPtr]::Zero) { 'no Firefox window has the marked title' }
elseif ([AssistRaise]::Raise($hwnd)) { 'raised' }
else { 'Windows refused to reorder the window' }
`;
