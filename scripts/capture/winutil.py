"""Shared helpers: find/move windows, send keys, record with ffmpeg gdigrab. Windows only."""
import ctypes, ctypes.wintypes as w, subprocess, time, os
u32 = ctypes.windll.user32
try: ctypes.windll.shcore.SetProcessDpiAwareness(2)
except Exception: pass
KEYEVENTF_KEYUP = 2
VK = dict(ctrl=0x11, alt=0x12, shift=0x10, enter=0x0D, esc=0x1B, tab=0x09, space=0x20, home=0x24, end=0x23,
          delete=0x2E, backspace=0x08, left=0x25, up=0x26, right=0x27, down=0x28, f1=0x70)
def vk(k):
    if k in VK: return VK[k]
    return ord(k.upper())
def press(*keys, hold=0.05):
    ks = [vk(k) for k in keys]
    for k in ks: u32.keybd_event(k, 0, 0, 0); time.sleep(0.02)
    time.sleep(hold)
    for k in reversed(ks): u32.keybd_event(k, 0, KEYEVENTF_KEYUP, 0); time.sleep(0.02)
def find(title_sub):
    res = []
    @ctypes.WINFUNCTYPE(w.BOOL, w.HWND, w.LPARAM)
    def cb(h, l):
        if u32.IsWindowVisible(h):
            n = u32.GetWindowTextLengthW(h)
            b = ctypes.create_unicode_buffer(n + 1); u32.GetWindowTextW(h, b, n + 1)
            if title_sub.lower() in b.value.lower(): res.append((h, b.value))
        return True
    u32.EnumWindowsProc = cb
    u32.EnumWindows(cb, 0)
    return res
def rect(h):
    r = w.RECT(); u32.GetWindowRect(h, ctypes.byref(r)); return r.left, r.top, r.right, r.bottom
def client_rect(h):
    r = w.RECT(); u32.GetClientRect(h, ctypes.byref(r))
    p = w.POINT(0, 0); u32.ClientToScreen(h, ctypes.byref(p))
    return p.x, p.y, r.right, r.bottom
def move(h, x, y, wd, ht):
    u32.ShowWindow(h, 9); u32.MoveWindow(h, x, y, wd, ht, True)
def focus(h):
    u32.keybd_event(0x12, 0, 0, 0); u32.keybd_event(0x12, 0, 2, 0)  # alt trick
    u32.ShowWindow(h, 9); u32.SetForegroundWindow(h); time.sleep(0.3)
def click(x, y, double=False):
    u32.SetCursorPos(x, y); time.sleep(0.05)
    for _ in range(2 if double else 1):
        u32.mouse_event(2, 0, 0, 0, 0); u32.mouse_event(4, 0, 0, 0, 0); time.sleep(0.08)
def typetext(s, delay=0.03):
    # unicode SendInput via keybd_event not possible; use WM_CHAR-ish via SendInput
    class KI(ctypes.Structure): _fields_=[("wVk",w.WORD),("wScan",w.WORD),("dwFlags",w.DWORD),("time",w.DWORD),("dwExtraInfo",ctypes.c_size_t)]
    class MI(ctypes.Structure): _fields_=[("dx",w.LONG),("dy",w.LONG),("mouseData",w.DWORD),("dwFlags",w.DWORD),("time",w.DWORD),("dwExtraInfo",ctypes.c_size_t)]
    class U(ctypes.Union): _fields_=[("ki",KI),("mi",MI)]
    class INP(ctypes.Structure): _fields_=[("type",w.DWORD),("u",U)]
    for ch in s:
        for fl in (4, 6):
            i = INP(1, U(ki=KI(0, ord(ch), fl, 0, 0)))
            u32.SendInput(1, ctypes.byref(i), ctypes.sizeof(INP))
        time.sleep(delay)
def ffmpeg_start(out, x, y, wd, ht, fps=30, extra=()):
    wd -= wd % 2; ht -= ht % 2
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "gdigrab", "-framerate", str(fps), "-draw_mouse", "0",
           "-offset_x", str(x), "-offset_y", str(y), "-video_size", f"{wd}x{ht}", "-i", "desktop",
           "-c:v", "libx264", "-preset", "ultrafast", "-crf", "12", "-pix_fmt", "yuv444p", *extra, out]
    return subprocess.Popen(cmd, stdin=subprocess.PIPE)
def ffmpeg_stop(p):
    try: p.stdin.write(b"q"); p.stdin.flush()
    except Exception: pass
    p.wait(timeout=30)
def shot(out, x, y, wd, ht):
    wd -= wd % 2; ht -= ht % 2
    subprocess.run(["ffmpeg","-y","-loglevel","error","-f","gdigrab","-draw_mouse","0","-offset_x",str(x),"-offset_y",str(y),
        "-video_size",f"{wd}x{ht}","-i","desktop","-frames:v","1",out], check=True)
def raise_(h):
    u32.SetWindowPos.argtypes=[ctypes.c_void_p,ctypes.c_void_p,ctypes.c_int,ctypes.c_int,ctypes.c_int,ctypes.c_int,ctypes.c_uint]
    u32.SetWindowPos(h, -1, 0, 0, 0, 0, 0x13)  # stays topmost, above topmost backdrop
    focus(h)
