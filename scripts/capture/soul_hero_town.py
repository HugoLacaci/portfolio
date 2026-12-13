# Hero take: both players walk a loop in Littleroot from the "town" savestates.
import sys, time, os, ctypes
sys.path.insert(0, r'C:\Projects\portfolio\scripts\capture')
import soul, winutil as W
RUN = soul.RUN; name = sys.argv[1]
def log(p): return open(rf'{RUN}\{p}\driver.log', encoding='utf-8', errors='ignore').read()
def waitsay(p, tag, timeout=120):
    t = time.time()
    while time.time() - t < timeout:
        if ('say ' + tag) in log(p)[-6000:]: return True
        time.sleep(0.05)
    print('timeout', p, tag); return False
d = soul.hwnds()
W.u32.SetWindowPos.argtypes = [ctypes.c_void_p, ctypes.c_void_p] + [ctypes.c_int] * 4 + [ctypes.c_uint]
for p, x in (('p1', 292), ('p2', 1032)): W.u32.SetWindowPos(d[p], -1, x, 300, 0, 0, 0x1)
time.sleep(0.5)
rc = {p: W.client_rect(d[p]) for p in d}; print(rc)
tag = 'h' + str(int(time.time()))
soul.both('load town', 'wait 30', 'say ' + tag); waitsay('p1', tag); waitsay('p2', tag)
time.sleep(6)
x1, y1, w1, h1 = rc['p1']; x2, y2, w2, h2 = rc['p2']
rec = W.ffmpeg_start(os.path.join(soul.OUT, 'video', name + '.mkv'), x1, y1, x2 + w2 - x1, max(h1, h2)); time.sleep(1.0)
soul.both('say recstart')
end = 'e' + tag
soul.send('p1', 'wait 30', 'hold LEFT 48', 'wait 24', 'hold DOWN 16', 'wait 24', 'hold RIGHT 80', 'wait 24', 'hold UP 16', 'wait 24', 'hold LEFT 32', 'wait 60', 'say ' + end)
soul.send('p2', 'wait 30', 'hold RIGHT 16', 'wait 24', 'hold DOWN 32', 'wait 24', 'hold LEFT 48', 'wait 24', 'hold UP 32', 'wait 24', 'hold RIGHT 32', 'wait 60', 'say ' + end)
waitsay('p1', end); waitsay('p2', end); time.sleep(0.6)
W.ffmpeg_stop(rec)
print(log('p1').splitlines()[-3:], log('p2').splitlines()[-3:])
