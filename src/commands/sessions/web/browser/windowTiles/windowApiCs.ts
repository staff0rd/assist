export const windowApiCs = `
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;
public class AssistWindowApi {
    [StructLayout(LayoutKind.Sequential)]
    public struct Rect { public int left, top, right, bottom; }

    [StructLayout(LayoutKind.Sequential)]
    public struct Placement { public int size, flags, show, minX, minY, maxX, maxY; public Rect normal; }

    const int DWMWA_EXTENDED_FRAME_BOUNDS = 9;
    protected const int GWL_EXSTYLE = -20;
    protected const int WS_EX_TOPMOST = 0x8;

    [DllImport("user32.dll")] static extern IntPtr SetThreadDpiAwarenessContext(IntPtr context);
    [DllImport("user32.dll")] protected static extern int GetWindowLong(IntPtr h, int index);
    [DllImport("user32.dll")] protected static extern bool GetWindowRect(IntPtr h, out Rect r);
    [DllImport("user32.dll")] protected static extern bool GetWindowPlacement(IntPtr h, ref Placement p);
    [DllImport("user32.dll")] protected static extern bool IsIconic(IntPtr h);
    [DllImport("user32.dll")] protected static extern bool IsZoomed(IntPtr h);
    [DllImport("dwmapi.dll", EntryPoint = "DwmGetWindowAttribute")] static extern int DwmGetRect(IntPtr h, int attribute, out Rect r, int size);

    protected static void UsePhysicalPixels() {
        var perMonitorAwareV2 = new IntPtr(-4);
        SetThreadDpiAwarenessContext(perMonitorAwareV2);
    }

    protected static Placement PlacementOf(IntPtr h) {
        var p = new Placement();
        p.size = Marshal.SizeOf(p);
        GetWindowPlacement(h, ref p);
        return p;
    }

    protected static Rect OuterRect(IntPtr h) {
        Rect r;
        GetWindowRect(h, out r);
        return r;
    }

    protected static Rect VisibleFrame(IntPtr h) {
        Rect r;
        return DwmGetRect(h, DWMWA_EXTENDED_FRAME_BOUNDS, out r, 16) == 0 ? r : OuterRect(h);
    }

    protected static string Json(bool value) { return value ? "true" : "false"; }

    protected static string Json(Rect r) {
        return "{\\"x\\":" + r.left + ",\\"y\\":" + r.top
            + ",\\"width\\":" + (r.right - r.left) + ",\\"height\\":" + (r.bottom - r.top) + "}";
    }
}
`;
