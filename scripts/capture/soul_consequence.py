# Consequence take: P1 starter (set to 1 HP, poisoned, speed 1 via w16 = test rig) faints vs a wild Pokemon on Route 101; P2 gets the Soul Link death message. Needs soul_reset.ps1 (server state rooms.prefaint.json + r101b savestates).
import sys, time, os, json, ctypes
sys.path.insert(0, r'C:\Projects\portfolio\scripts\capture')
import soul, winutil as W
RUN = soul.RUN
name = sys.argv[1]
G = dict(cb2=50357972, ow=135872340, funcs=50340860, waitstr=134616388, action=134596324, msgmode=33559997)
def log(p): return open(rf'{RUN}\{p}\driver.log', encoding='utf-8', errors='ignore').read()
def waitsay(p, tag, timeout=120):
    t = time.time()
    while time.time() - t < timeout:
        if ('say ' + tag) in log(p)[-6000:]: return True
        time.sleep(0.05)
    print('timeout', p, tag); return False
d = soul.hwnds()
W.u32.SetWindowPos.argtypes = [ctypes.c_void_p, ctypes.c_void_p] + [ctypes.c_int] * 4 + [ctypes.c_uint]
for p, x in (('p1', 292), ('p2', 1032)):
    W.u32.SetWindowPos(d[p], -1, x, 300, 0, 0, 0x1)
time.sleep(0.5)
rc = {p: W.client_rect(d[p]) for p in d}
print('client rects', rc)
tag = 'k' + str(int(time.time()))
soul.send('p1', 'load r101b', 'w16 33759598 1', 'w16 33759592 8', 'w16 33759606 1', 'wait 30', 'say ' + tag)
soul.send('p2', 'load r101b', 'wait 30', 'say ' + tag)
waitsay('p1', tag); waitsay('p2', tag)
time.sleep(6)  # bridge reconnect after state load
if '--norec' not in sys.argv:
    x1, y1, w1, h1 = rc['p1']; x2, y2, w2, h2 = rc['p2']
    X, Y = x1, y1; Wd = x2 + w2 - x1; Ht = max(h1, h2)
    rec = W.ffmpeg_start(os.path.join(soul.OUT, 'video', name + '.mkv'), X, Y, Wd, Ht)
    time.sleep(1.0)
soul.send('p1', 'say recstart'); soul.send('p2', 'say recstart')
t0 = time.time()
end = 'e' + tag
soul.send('p1', 'wait 30', 'hold LEFT 80', 'wait 8', f"stepenc {G['cb2']} {G['ow']} 40", 'say enc',
          f"waitfn {G['funcs']} {G['waitstr']} 1500", 'wait 40',
          f"tapuntil A {G['funcs']} {G['action']} 90 1500", 'say menu', 'wait 30', 'tap A', 'wait 22', 'tap RIGHT', 'wait 14', 'tap A', 'say leer',
          'wait 90', 'r16 33555696', 'r16 33555702', 'w16 33555702 300', f"tapuntil B {G['cb2']} {G['ow']} 60 2400", 'say back')
soul.send('p2', f"waitb {G['msgmode']} 2 6000", 'say msg', 'wait 150', 'tap A', 'wait 200', 'say ' + end)
waitsay('p2', end, 120)
marks = {}
for p in ('p1', 'p2'):
    for line in log(p).splitlines()[-80:]:
        if 'say ' in line or 'encounter' in line or 'waitfn' in line: marks.setdefault(p, []).append(line)
time.sleep(0.5)
if '--norec' not in sys.argv: W.ffmpeg_stop(rec)
print('dur', time.time() - t0)
print(json.dumps(marks, indent=1))
