import winutil as W,time,sys
# usage: ex.py out.png action...   actions: c:x:y (click in crop coords)  d:x:y dblclick  k:ctrl+1  t:text  w:secs
out=sys.argv[1]
for a in sys.argv[2:]:
    p=a.split(':')
    if p[0]=='c': W.click(int(p[1])+380,int(p[2])+300)
    elif p[0]=='d': W.click(int(p[1])+380,int(p[2])+300,True)
    elif p[0]=='k': W.press(*p[1].split('+'))
    elif p[0]=='t': W.typetext(a[2:])
    elif p[0]=='w': time.sleep(float(p[1]))
time.sleep(.6)
W.shot(out,380,300,1800,900)
