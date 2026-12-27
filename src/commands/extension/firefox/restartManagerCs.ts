/** Windows' own way to find the programs that have a file open and to close them, as an installer does. Kept to C# 5, the newest that Windows PowerShell compiles. */
export const restartManagerCs = `
using System;
using System.ComponentModel;
using System.Runtime.InteropServices;
using System.Text;
using FILETIME = System.Runtime.InteropServices.ComTypes.FILETIME;
public class AssistRestartManager {
    [StructLayout(LayoutKind.Sequential)]
    struct UniqueProcess {
        public int Id;
        public FILETIME StartTime;
    }

    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    struct ProcessInfo {
        public UniqueProcess Process;
        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 256)] public string AppName;
        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 64)] public string ServiceName;
        public uint Type;
        public uint Status;
        public uint SessionId;
        [MarshalAs(UnmanagedType.Bool)] public bool Restartable;
    }

    [DllImport("rstrtmgr.dll", CharSet = CharSet.Unicode)]
    static extern int RmStartSession(out uint session, int flags, StringBuilder key);

    [DllImport("rstrtmgr.dll")]
    static extern int RmEndSession(uint session);

    [DllImport("rstrtmgr.dll", CharSet = CharSet.Unicode)]
    static extern int RmRegisterResources(
        uint session, uint fileCount, string[] files,
        uint processCount, [In] UniqueProcess[] processes,
        uint serviceCount, string[] services);

    [DllImport("rstrtmgr.dll")]
    static extern int RmGetList(
        uint session, out uint needed, ref uint count,
        [In, Out] ProcessInfo[] found, ref uint rebootReasons);

    [DllImport("rstrtmgr.dll")]
    static extern int RmShutdown(uint session, uint flags, IntPtr progress);

    static void Check(int error) {
        if (error != 0) throw new Win32Exception(error);
    }

    static uint Start() {
        uint session;
        Check(RmStartSession(out session, 0, new StringBuilder(33)));
        return session;
    }

    public static int[] Holders(string file) {
        uint session = Start();
        try {
            Check(RmRegisterResources(session, 1, new[] { file }, 0, null, 0, null));
            uint needed = 0, count = 0, reasons = 0;
            ProcessInfo[] found = null;
            int error;
            // 234 is ERROR_MORE_DATA, and the list can grow between two calls
            while ((error = RmGetList(session, out needed, ref count, found, ref reasons)) == 234) {
                count = needed;
                found = new ProcessInfo[count];
            }
            Check(error);
            var ids = new int[count];
            for (int i = 0; i < count; i++) ids[i] = found[i].Process.Id;
            return ids;
        } finally {
            RmEndSession(session);
        }
    }

    public static void Quit(int id, long startTime) {
        uint session = Start();
        try {
            var process = new UniqueProcess {
                Id = id,
                StartTime = new FILETIME {
                    dwLowDateTime = unchecked((int)startTime),
                    dwHighDateTime = (int)(startTime >> 32)
                }
            };
            Check(RmRegisterResources(session, 0, null, 1, new[] { process }, 0, null));
            // no flags: a program that does not agree to close is left open
            Check(RmShutdown(session, 0, IntPtr.Zero));
        } finally {
            RmEndSession(session);
        }
    }
}
`;
