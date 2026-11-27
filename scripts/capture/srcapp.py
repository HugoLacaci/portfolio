"""Neutral 'source app' window (stand-in for Notepad, which restores the user's private tabs).
Usage: python srcapp.py <textfile> [x y w h]"""
import tkinter as tk, sys
txt = open(sys.argv[1], encoding="utf-8").read()
x, y, w, h = (int(a) for a in sys.argv[2:6]) if len(sys.argv) > 5 else (450, 380, 660, 560)
r = tk.Tk(); r.title("Status report - Notes"); r.geometry(f"{w}x{h}+{x}+{y}"); r.attributes("-topmost", True)
t = tk.Text(r, wrap="word", font=("Segoe UI", 15), bg="#fbfbfb", fg="#1d1d1d", padx=22, pady=18, relief="flat",
            insertbackground="#1d1d1d", selectbackground="#9cc4f5", selectforeground="#000", spacing1=2, spacing3=10)
t.pack(fill="both", expand=True); t.insert("1.0", txt)
r.mainloop()
