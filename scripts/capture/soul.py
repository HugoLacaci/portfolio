"""Soul Esmeralda session helpers. Run soul_start.ps1 first (server must already run, see soul-esmeralda notes)."""
import winutil as W, subprocess, ctypes, ctypes.wintypes as w, time, os, json, re
RUN = r'C:\Projects\portfolio-raw\soul-esmeralda\run'
OUT = r'C:\Projects\portfolio-raw\soul-esmeralda'
def pids():
    out = subprocess.run(['powershell', '-NoProfile', '-Command',
        "Get-CimInstance Win32_Process -Filter \"Name='mGBA.exe'\" | % { $_.ProcessId.ToString() + '|' + $_.CommandLine }"],
        capture_output=True, text=True).stdout
    d = {}
    for l in out.splitlines():
        if '|' not in l: continue
        pid, cl = l.split('|', 1)
        for k in ('p1', 'p2', 's1', 's2'):
            if (chr(92) + k + chr(92) + 'lua') in cl or (chr(92) + k + chr(92) + 'driver') in cl: d[k] = int(pid)
    return d
def hwnds():
    d = {}
    for p, pid in pids().items():
        for h, t in W.find('POKEMON'):
            q = w.DWORD(); W.u32.GetWindowThreadProcessId(h, ctypes.byref(q))
            if q.value == pid: d[p] = h
    return d
def layout(x1=280, y=300, x2=1100):
    d = hwnds()
    for p, x in (('p1', x1), ('p2', x2)):
        W.u32.SetWindowPos.argtypes = [ctypes.c_void_p, ctypes.c_void_p] + [ctypes.c_int] * 4 + [ctypes.c_uint]
        W.u32.SetWindowPos(d[p], -1, x, y, 0, 0, 0x1)  # topmost, move only
    return d
def send(p, *cmds):
    with open(rf'{RUN}\{p}\cmd.txt', 'a') as f: f.write('\n'.join(cmds) + '\n')
def both(*cmds):
    for p in ('p1', 'p2'): send(p, *cmds)
def client(p):
    return W.client_rect(hwnds()[p])
SPD = r'C:\Users\hugol\AppData\Local\Temp\claude\9919beaa12ed540b\94c3766d-9576-494d-9a82-ad5615dd7eb1\scratchpad\lx'
def view(tag, scale=0.6):
    W.shot(SPD + rf'\{tag}.full.png', 270, 290, 1580, 560)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',SPD+rf'\{tag}.full.png','-vf',f'scale=iw*{scale}:-1',SPD+rf'\{tag}.png'])
    return SPD + rf'\{tag}.png'
def waitmark(tag, players=('p1', 'p2'), timeout=90):
    """Block until every player's driver.log contains 'say <tag>' (frame-accurate sync, independent of emulator speed)."""
    t = time.time()
    while time.time() - t < timeout:
        if all(('say ' + tag) in open(rf'{RUN}\{p}\driver.log', encoding='utf-8', errors='ignore').read()[-4000:] for p in players): return True
        time.sleep(0.1)
    return False
