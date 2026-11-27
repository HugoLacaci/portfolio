"""Lexa capture. Prereqs (see README in this folder's header of lexa.py):
 1) python backdrop.py            (plain topmost backdrop)
 2) powershell -File start_lexa.ps1   (isolated empty profile)
 3) python srcapp.py lexa_memo.txt 450 380 660 560   (source app window titled 'Status report - Notes')
Usage: python lexa.py warm|rec|hero|shots
"""
import winutil as W, time, json, sys, os
OUT = r'C:\Projects\portfolio-raw\lexa'
R = (400, 320, 1840, 720)            # capture region on the 2560x1440 monitor
LEXA_POS = (1150, 340, 1056, 669)
O = (380, 300)                       # origin used when coordinates were measured
def P(x, y): return (x + O[0], y + O[1])
def triple(x, y):
    W.u32.SetCursorPos(x, y)
    for _ in range(3): W.u32.mouse_event(2, 0, 0, 0, 0); W.u32.mouse_event(4, 0, 0, 0, 0); time.sleep(.07)
def lexa(): return W.find('Lexa')[0][0]
def notes(): return W.find('Notes')[0][0]
def cl(x, y, dbl=False):
    W.click(*P(x, y), double=dbl); time.sleep(.15); W.u32.SetCursorPos(1300, 1300)
def to_lexa(): W.raise_(lexa())
def select_sentence(y):                  # y = crop y of the line in the Notes window
    W.raise_(notes()); time.sleep(.4); triple(*P(300, y)); time.sleep(1.0)
def hotkey_translate(): W.press('ctrl', 'alt', 't')
def reset_state():
    W.move(lexa(), *LEXA_POS); to_lexa(); time.sleep(.5)
    cl(960, 400); W.press('ctrl', 'a'); W.press('delete'); time.sleep(.5)
    cl(1604, 106); time.sleep(.3)
def set_glossary(text):
    cl(1608, 59); time.sleep(1.2); cl(1620, 530); W.press('ctrl', 'a'); W.press('delete')
    if text: W.typetext(text)
    cl(1530, 430); time.sleep(1.0); cl(1787, 71); time.sleep(1.0)
chapters = []
t0 = None
def chap(title, desc):
    chapters.append({'t': round(time.time() - t0, 1), 'title': title, 'description': desc}); print(chapters[-1], flush=True)
def scenes(rec):
    global t0
    reset_state()
    if rec:
        p = W.ffmpeg_start(os.path.join(OUT, 'video', 'lexa-demo.mkv'), *R); time.sleep(1.0)
    t0 = time.time()
    time.sleep(1.5)
    chap('Traducir la selección', 'Selecciona una frase en cualquier app y pulsa Ctrl+Alt+T: Lexa la copia y la traduce, con variantes neutra, formal, coloquial y business.')
    select_sentence(322); hotkey_translate(); time.sleep(9 if not rec else 8)
    chap('Ficha de palabra en contexto', 'Doble clic en una palabra del origen: acepción que encaja en la frase, ejemplos y otras acepciones.')
    to_lexa(); time.sleep(.6); cl(1100, 400); time.sleep(.6); cl(1030, 148, True); time.sleep(16 if not rec else 6)
    chap('Modo Business', 'El selector de registro cambia la traducción: de informal a business sobre la misma frase.')
    cl(1604, 106); time.sleep(.5)
    cl(1421, 665); time.sleep(.8); cl(1412, 747); time.sleep(9 if not rec else 5)
    cl(1421, 665); time.sleep(.8); cl(1413, 772); time.sleep(9 if not rec else 5)
    chap('Inglés británico vs estadounidense', 'Al traducir al inglés, Lexa avisa cuando UK y US difieren (autumn / fall) y da cada variante.')
    cl(960, 400); W.press('ctrl', 'a'); W.press('delete'); W.typetext('Me tomaré unas vacaciones en otoño.'); W.press('enter'); time.sleep(14 if not rec else 7)
    chap('Historial', 'Todo lo traducido queda en un historial local con búsqueda y favoritos.')
    cl(1684, 106); time.sleep(4)
    chap('Glosario de empresa', 'Un glosario propio fuerza la traducción de tus términos: steering committee pasa a comité de dirección.')
    cl(1608, 59); time.sleep(1.5); cl(1620, 530); W.typetext('steering committee = comité de dirección'); time.sleep(.8)
    cl(1530, 430); time.sleep(2.5); cl(1787, 71); time.sleep(1.0)
    cl(1604, 106); select_sentence(322); hotkey_translate(); time.sleep(9 if not rec else 6)
    chap('Tres tamaños', 'Ctrl+1, Ctrl+2 y Ctrl+3: Mini, Compacto y Completo.')
    to_lexa(); time.sleep(.5); cl(1100, 59); time.sleep(.4)
    W.press('ctrl', '2'); time.sleep(3); W.press('ctrl', '1'); time.sleep(3); W.press('ctrl', '3'); time.sleep(3)
    chap('Fin', '')
    total = time.time() - t0
    if rec:
        W.ffmpeg_stop(p)
        json.dump({'video': 'lexa-demo.mp4', 'duration': round(total, 1), 'chapters': chapters},
                  open(os.path.join(OUT, 'video', 'lexa-demo.chapters.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
if __name__ == '__main__':
    m = sys.argv[1]
    if m == 'warm': scenes(False)
    elif m == 'rec': scenes(True)

def wshot(name):
    r = W.rect(lexa()); time.sleep(.5)
    W.shot(os.path.join(OUT, 'img', name + '.png'), r[0], r[1], r[2] - r[0], r[3] - r[1])
def hero():
    reset_state(); p = W.ffmpeg_start(os.path.join(OUT, 'video', 'lexa-hero.mkv'), *R); time.sleep(1.0)
    time.sleep(1.0); select_sentence(322); hotkey_translate(); time.sleep(6.0)
    W.ffmpeg_stop(p)
def shots():
    reset_state(); select_sentence(322); hotkey_translate(); time.sleep(8); to_lexa(); cl(1100, 59); time.sleep(.3)
    wshot('lexa-full-translation')
    cl(1030, 148, True); time.sleep(5); wshot('lexa-word-card')
    cl(1604, 106); cl(1421, 665); time.sleep(.8); cl(1412, 747); time.sleep(8); wshot('lexa-business-informal')
    cl(1421, 665); time.sleep(.8); cl(1413, 772); time.sleep(8); wshot('lexa-business-mode')
    cl(960, 400); W.press('ctrl', 'a'); W.press('delete'); W.typetext('Me tomaré unas vacaciones en otoño.'); W.press('enter'); time.sleep(12); wshot('lexa-uk-vs-us')
    cl(1684, 106); time.sleep(3); wshot('lexa-history')
    cl(1608, 59); time.sleep(1.5); cl(1620, 530); W.typetext('steering committee = comité de dirección'); cl(1530, 430); time.sleep(1.5); wshot('lexa-glossary')
    cl(1620, 530); W.press('ctrl', 'a'); W.press('delete'); cl(1530, 430); time.sleep(1); cl(1787, 71); time.sleep(1)
    cl(1100, 59); W.press('ctrl', '2'); time.sleep(2); wshot('lexa-mode-compact')
    W.press('ctrl', '1'); time.sleep(2); wshot('lexa-mode-mini')
    W.press('ctrl', '3'); time.sleep(2); wshot('lexa-mode-full')
if __name__ == '__main__' and sys.argv[1] == 'hero': hero()
if __name__ == '__main__' and sys.argv[1] == 'shots': shots()
def glossary_shot():
    reset_state(); set_glossary('')
    cl(1608, 59); time.sleep(1.5); cl(1620, 530); W.typetext('steering committee = comité de dirección'); cl(1530, 430); time.sleep(1.5); wshot('lexa-glossary')
    cl(1620, 530); W.press('ctrl', 'a'); W.press('delete'); cl(1530, 430); time.sleep(1); cl(1787, 71)
if __name__ == '__main__' and sys.argv[1] == 'glossary': glossary_shot()
