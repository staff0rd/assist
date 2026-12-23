import { windowApiCs } from "./windowApiCs";

export const assistTilesCs = `${windowApiCs}
public class AssistTiles : AssistWindowApi {
    const int SW_SHOWMAXIMIZED = 3;
    const int SW_SHOWNOACTIVATE = 4;
    const int SW_SHOWMINNOACTIVE = 7;
    const int WPF_RESTORETOMAXIMIZED = 2;
    const uint WM_CLOSE = 0x10;
    const uint SWP_NOSIZE = 0x1;
    const uint SWP_NOMOVE = 0x2;
    const uint SWP_NOZORDER = 0x4;
    const uint SWP_NOACTIVATE = 0x10;
    static readonly IntPtr HWND_TOPMOST = new IntPtr(-1);
    static readonly IntPtr HWND_NOTOPMOST = new IntPtr(-2);

    [DllImport("user32.dll")] static extern bool SetWindowPlacement(IntPtr h, ref Placement p);
    [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr h, int command);
    [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr h, IntPtr after, int x, int y, int cx, int cy, uint flags);
    [DllImport("user32.dll")] static extern bool IsWindow(IntPtr h);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern bool PostMessage(IntPtr h, uint message, IntPtr w, IntPtr l);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern bool SetProp(IntPtr h, string name, IntPtr value);

    static Rect Parse(string text) {
        var n = Array.ConvertAll(text.Split(' '), int.Parse);
        return new Rect { left = n[0], top = n[1], right = n[0] + n[2], bottom = n[1] + n[3] };
    }

    static bool Same(Rect a, Rect b) {
        return a.left == b.left && a.top == b.top && a.right == b.right && a.bottom == b.bottom;
    }

    static string Report(IntPtr h, bool ok) {
        return "{\\"hwnd\\":\\"" + h + "\\",\\"ok\\":" + Json(ok)
            + ",\\"visibleFrame\\":" + Json(VisibleFrame(h)) + "}";
    }

    static bool SetOuter(IntPtr h, Rect r) {
        return SetWindowPos(h, IntPtr.Zero, r.left, r.top, r.right - r.left, r.bottom - r.top,
            SWP_NOZORDER | SWP_NOACTIVATE);
    }

    static void LetOwnerSkipSaving(IntPtr h, Rect r) {
        SetProp(h, "assist-temporary-x", new IntPtr(r.left));
        SetProp(h, "assist-temporary-y", new IntPtr(r.top));
        SetProp(h, "assist-temporary-width", new IntPtr(r.right - r.left));
        SetProp(h, "assist-temporary-height", new IntPtr(r.bottom - r.top));
    }

    static Rect OuterForFrame(IntPtr h, Rect want) {
        var outer = OuterRect(h);
        var frame = VisibleFrame(h);
        return new Rect {
            left = want.left + outer.left - frame.left,
            top = want.top + outer.top - frame.top,
            right = want.right + outer.right - frame.right,
            bottom = want.bottom + outer.bottom - frame.bottom };
    }

    public static string Move(long hwnd, string to, bool temporary) {
        UsePhysicalPixels();
        var h = new IntPtr(hwnd);
        var want = Parse(to);
        if (IsZoomed(h)) ShowWindow(h, SW_SHOWNOACTIVATE);
        bool ok = true;
        const int attemptsAsBordersRescale = 4;
        for (int i = 0; i < attemptsAsBordersRescale && ok && !Same(VisibleFrame(h), want); i++) {
            var outer = OuterForFrame(h, want);
            if (temporary) LetOwnerSkipSaving(h, outer);
            ok = SetOuter(h, outer);
            System.Threading.Thread.Sleep(30);
        }
        return Report(h, ok);
    }

    static bool SetOuterAcrossScales(IntPtr h, Rect r) {
        return SetOuter(h, r) && SetOuter(h, r);
    }

    public static string Restore(long hwnd, string unmaximized, string outer, bool maximized) {
        UsePhysicalPixels();
        var h = new IntPtr(hwnd);
        bool minimized = IsIconic(h);
        var p = PlacementOf(h);
        p.normal = Parse(unmaximized);
        p.flags = maximized ? WPF_RESTORETOMAXIMIZED : 0;
        p.show = minimized ? SW_SHOWMINNOACTIVE : SW_SHOWNOACTIVATE;
        bool ok = SetWindowPlacement(h, ref p);
        if (!minimized && maximized) ShowWindow(h, SW_SHOWMAXIMIZED);
        else if (!minimized) ok = SetOuterAcrossScales(h, Parse(outer));
        return Report(h, ok);
    }

    public static string Close(long hwnd) {
        var h = new IntPtr(hwnd);
        PostMessage(h, WM_CLOSE, IntPtr.Zero, IntPtr.Zero);
        for (int i = 0; i < 20 && IsWindow(h); i++) System.Threading.Thread.Sleep(50);
        return Report(h, !IsWindow(h));
    }

    public static string RaiseWithoutFocus(long hwnd) {
        var h = new IntPtr(hwnd);
        if (IsIconic(h)) ShowWindow(h, SW_SHOWNOACTIVATE);
        if ((GetWindowLong(h, GWL_EXSTYLE) & WS_EX_TOPMOST) != 0) return Report(h, true);
        uint orderOnly = SWP_NOSIZE | SWP_NOMOVE | SWP_NOACTIVATE;
        bool ok = SetWindowPos(h, HWND_TOPMOST, 0, 0, 0, 0, orderOnly)
            && SetWindowPos(h, HWND_NOTOPMOST, 0, 0, 0, 0, orderOnly);
        return Report(h, ok);
    }
}`;
