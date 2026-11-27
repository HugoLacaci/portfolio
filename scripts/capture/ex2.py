import winutil as W,time
def triple(x,y):
    W.u32.SetCursorPos(x,y)
    for _ in range(3): W.u32.mouse_event(2,0,0,0,0);W.u32.mouse_event(4,0,0,0,0);time.sleep(.07)
n=W.find('Notes')[0][0]; l=W.find('Lexa')[0][0]
# type glossary
W.click(1620+380,530+300); W.typetext("steering committee = comité de dirección"); W.click(1530+380,430+300); time.sleep(.5)
W.shot(r'C:\Users\hugol\AppData\Local\Temp\d2.png',380,300,1800,900)
W.click(1787+380,71+300); time.sleep(1)
W.raise_(n); triple(680,610); time.sleep(.5); W.press('ctrl','alt','t'); time.sleep(9)
W.shot(r'C:\Users\hugol\AppData\Local\Temp\d3.png',380,300,1800,900)
