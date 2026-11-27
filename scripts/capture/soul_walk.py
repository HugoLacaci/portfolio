r"""Scene: both Soul Link players walk in the same map (Littleroot) and see each other.
Needs: backdrop.py, soul_start.ps1 running (server + 2 mGBA), and an 'outside' savestate in run\p1 and run\p2."""
import soul, winutil as W, time, json, ctypes, os, sys
REG = (300, 352, 1460, 480)      # both 720x480 game areas (3x of 240x160) plus a 20px gap
def place():
    d = soul.hwnds()
    W.u32.SetWindowPos.argtypes = [ctypes.c_void_p, ctypes.c_void_p] + [ctypes.c_int] * 4 + [ctypes.c_uint]
    for p, x in (('p1', 292), ('p2', 1032)):
        W.u32.SetWindowPos(d[p], -1, x, 300, 0, 0, 0x1); W.raise_(d[p])
    return d
P1 = ['wait 60','hold RIGHT 80','wait 30','hold DOWN 32','wait 30','hold LEFT 96','wait 30','hold UP 32','wait 30','shot walk1','hold RIGHT 64','wait 40','hold DOWN 16','hold LEFT 48','wait 60']
P2 = ['wait 60','hold DOWN 32','hold RIGHT 112','wait 30','shot walk1','hold LEFT 64','wait 30','hold DOWN 16','hold LEFT 48','wait 30','hold UP 16','hold RIGHT 96','wait 60']
def run(name, rec=True, secs=24):
    place(); soul.both('load outside', 'wait 90'); time.sleep(3)
    if rec: p = W.ffmpeg_start(os.path.join(soul.OUT, 'video', name + '.mkv'), *REG); time.sleep(1.0)
    soul.send('p1', *P1); soul.send('p2', *P2)
    time.sleep(secs)
    if rec: W.ffmpeg_stop(p)
if __name__ == '__main__': run(sys.argv[1] if len(sys.argv) > 1 else 'walk-test')
