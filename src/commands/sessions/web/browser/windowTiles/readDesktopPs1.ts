import { windowApiCs } from "./windowApiCs";

export const readDesktopPs1 = (openedMarker = "") => `
$ProgressPreference = 'SilentlyContinue'
Add-Type @"
${windowApiCs}
public class AssistDesktop : AssistWindowApi {
    delegate bool EnumProc(IntPtr h, IntPtr lParam);
    delegate bool MonitorProc(IntPtr m, IntPtr dc, IntPtr rect, IntPtr lParam);

    [StructLayout(LayoutKind.Sequential)]
    struct MonitorInfo { public int size; public Rect bounds; public Rect work; public uint flags; }

    const uint MONITORINFOF_PRIMARY = 1;
    const uint MONITOR_DEFAULTTONEAREST = 2;
    const uint GW_OWNER = 4;
    const int DWMWA_CLOAKED = 14;
    const int WS_EX_TRANSPARENT = 0x20;
    const int WS_EX_TOOLWINDOW = 0x80;
    const int WS_EX_NOACTIVATE = 0x08000000;

    [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc callback, IntPtr lParam);
    [DllImport("user32.dll")] static extern bool EnumDisplayMonitors(IntPtr dc, IntPtr clip, MonitorProc callback, IntPtr lParam);
    [DllImport("user32.dll")] static extern bool GetMonitorInfo(IntPtr m, ref MonitorInfo info);
    [DllImport("user32.dll")] static extern IntPtr MonitorFromWindow(IntPtr h, uint flags);
    [DllImport("user32.dll")] static extern IntPtr GetWindow(IntPtr h, uint command);
    [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
    [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr h, StringBuilder text, int max);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder text, int max);
    [DllImport("dwmapi.dll")] static extern int DwmGetWindowAttribute(IntPtr h, int attribute, out int value, int size);

    static bool OnOtherVirtualDesktop(IntPtr h) {
        int cloaked;
        return DwmGetWindowAttribute(h, DWMWA_CLOAKED, out cloaked, 4) == 0 && cloaked != 0;
    }

    static string ProcessOfBrowserLikeWindow(string windowClass, uint pid) {
        if (windowClass != "MozillaWindowClass" && windowClass != "Chrome_WidgetWin_1") return "";
        try { return System.Diagnostics.Process.GetProcessById((int)pid).ProcessName.ToLowerInvariant(); }
        catch { return ""; }
    }

    static string Describe(IntPtr h, uint pid, string windowClass, string title, List<IntPtr> monitors) {
        int style = GetWindowLong(h, GWL_EXSTYLE);
        return "{\\"hwnd\\":\\"" + h + "\\",\\"pid\\":" + pid
            + ",\\"process\\":\\"" + ProcessOfBrowserLikeWindow(windowClass, pid) + "\\""
            + ",\\"assist\\":" + Json(title == "project-switch-webview")
            + ",\\"monitorIndex\\":" + monitors.IndexOf(MonitorFromWindow(h, MONITOR_DEFAULTTONEAREST))
            + ",\\"onOtherVirtualDesktop\\":" + Json(OnOtherVirtualDesktop(h))
            + ",\\"minimized\\":" + Json(IsIconic(h))
            + ",\\"maximized\\":" + Json(IsZoomed(h))
            + ",\\"topmost\\":" + Json((style & WS_EX_TOPMOST) != 0)
            + ",\\"overlay\\":" + Json((style & (WS_EX_TRANSPARENT | WS_EX_TOOLWINDOW | WS_EX_NOACTIVATE)) != 0)
            + ",\\"owned\\":" + Json(GetWindow(h, GW_OWNER) != IntPtr.Zero)
            + ",\\"visibleFrame\\":" + Json(VisibleFrame(h))
            + ",\\"outer\\":" + Json(OuterRect(h))
            + ",\\"unmaximizedOuter\\":" + Json(PlacementOf(h).normal) + "}";
    }

    public static string Read(string openedMarker) {
        UsePhysicalPixels();
        var handles = new List<IntPtr>();
        var monitors = new List<string>();
        EnumDisplayMonitors(IntPtr.Zero, IntPtr.Zero, (m, dc, r, l) => {
            var info = new MonitorInfo();
            info.size = Marshal.SizeOf(info);
            GetMonitorInfo(m, ref info);
            handles.Add(m);
            monitors.Add("{\\"primary\\":" + Json((info.flags & MONITORINFOF_PRIMARY) != 0)
                + ",\\"workArea\\":" + Json(info.work) + "}");
            return true;
        }, IntPtr.Zero);

        string opened = "null";
        var windows = new List<string>();
        EnumWindows((h, l) => {
            if (!IsWindowVisible(h)) return true;
            var text = new StringBuilder(512);
            GetClassName(h, text, text.Capacity);
            string windowClass = text.ToString();
            text.Clear();
            GetWindowText(h, text, text.Capacity);
            string title = text.ToString();
            uint pid;
            GetWindowThreadProcessId(h, out pid);
            if (openedMarker != "" && windowClass == "MozillaWindowClass" && title.Contains(openedMarker))
                opened = "\\"" + h + "\\"";
            windows.Add(Describe(h, pid, windowClass, title, handles));
            return true;
        }, IntPtr.Zero);
        return "{\\"monitors\\":[" + string.Join(",", monitors) + "],\\"openedHwnd\\":" + opened
            + ",\\"windowsFrontToBack\\":[" + string.Join(",", windows) + "]}";
    }
}
"@

$openedMarker = '${openedMarker}'
for ($i = 0; $i -lt 30; $i++) {
    if ($i -gt 0) { Start-Sleep -Milliseconds 50 }
    $desktop = [AssistDesktop]::Read($openedMarker)
    if ($openedMarker -eq '' -or $desktop -notmatch '"openedHwnd":null') { break }
}
$desktop
`;
