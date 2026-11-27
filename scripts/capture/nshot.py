import sys,time,subprocess,soul
p=sys.argv[1]; cmds=sys.argv[2:]
soul.send(p,*cmds,'wait 5','shot n'); time.sleep(float(1+sum(int(c.split()[-1]) for c in cmds if c.split()[0] in('hold','wait','mash'))/45))
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',rf'{soul.RUN}\{p}\shots\n.png','-vf','scale=720:-1:flags=neighbor',soul.SPD+rf'\n_{p}.png'])
