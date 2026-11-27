r"""Two-seed split screen. Needs soul_seed_start.ps1 (instances s1,s2) and backdrop.py."""
import soul, winutil as W, ctypes, time, os, sys
REG = (300, 352, 1460, 480)
def place():
    d = soul.hwnds()
    W.u32.SetWindowPos.argtypes = [ctypes.c_void_p, ctypes.c_void_p] + [ctypes.c_int] * 4 + [ctypes.c_uint]
    for p, x in (('s1', 292), ('s2', 1032)):
        W.u32.SetWindowPos(d[p], -1, x, 300, 0, 0, 0x1); W.raise_(d[p])
    for h, t in W.find('Scripting'): W.u32.SetWindowPos(h, 0, -1150, 100, 0, 0, 0x1)
def view(tag):
    W.shot(soul.SPD + rf'\{tag}.png', *REG); return soul.SPD + rf'\{tag}.png'
