r"""Soul Link chaptered demo + hero. Usage: python soul_demo.py demo|hero"""
import soul, soul_walk as S, winutil as W, time, json, os, sys
OUT = soul.OUT
def demo():
    S.place(); soul.both('load outside', 'wait 90'); time.sleep(3)
    tag = str(int(time.time()))
    p = W.ffmpeg_start(os.path.join(OUT, 'video', 'soullink-demo.mkv'), *S.REG); time.sleep(1.0)
    t0 = time.time(); ch = []
    def chap(title, desc): ch.append({'t': round(time.time() - t0, 1), 'title': title, 'description': desc}); print(ch[-1], flush=True)
    time.sleep(1.2)
    chap('Dos jugadores, un mundo', 'Dos copias del juego, una sala en el servidor relay: cada jugador ve caminar al otro por Littleroot Town en tiempo real.')
    soul.send('p1', *S.P1, 'shot walkA', *S.P1, 'say a' + tag); soul.send('p2', *S.P2, *S.P2, 'say a' + tag); soul.waitmark('a' + tag)
    soul.both('shot walkB')
    chap('Estado de la sala en el menú de pausa', 'El menú de pausa muestra Soul Link: conectado, dónde está el compañero y el nivel máximo permitido.')
    soul.both('tap START', 'wait 45', 'shot menu', 'wait 150', 'say b' + tag); soul.waitmark('b' + tag)
    chap('Pantalla de vínculos', 'VÍNCULOS lista las parejas de Pokémon enlazadas (aún vacía: se crean al capturar los dos en la misma zona).')
    soul.both('tap A', 'wait 45', 'shot links', 'wait 150', 'say c' + tag); soul.waitmark('c' + tag)
    soul.both('tap B', 'wait 20', 'tap B', 'wait 40', 'say d' + tag); soul.waitmark('d' + tag)
    chap('Fin', '')
    tot = time.time() - t0; W.ffmpeg_stop(p)
    json.dump({'video': 'soullink-demo.mp4', 'duration': round(tot, 1), 'chapters': ch}, open(os.path.join(OUT, 'video', 'soullink-demo.chapters.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
def hero():
    S.place(); soul.both('load outside', 'wait 90'); time.sleep(3)
    p = W.ffmpeg_start(os.path.join(OUT, 'video', 'soullink-hero.mkv'), *S.REG); time.sleep(1.0)
    tag = 'h' + str(int(time.time()))
    soul.send('p1', 'wait 40', 'hold RIGHT 80', 'wait 20', 'hold DOWN 32', 'wait 20', 'hold LEFT 96', 'wait 20', 'hold UP 32', 'wait 100', 'say ' + tag)
    soul.send('p2', 'wait 40', 'hold DOWN 32', 'hold RIGHT 112', 'wait 20', 'hold LEFT 64', 'wait 20', 'hold DOWN 16', 'hold LEFT 48', 'wait 40', 'say ' + tag)
    soul.waitmark(tag); W.ffmpeg_stop(p)
if __name__ == '__main__': {'demo': demo, 'hero': hero}[sys.argv[1]]()
