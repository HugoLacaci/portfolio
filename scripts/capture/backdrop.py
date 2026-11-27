"""Plain full-screen backdrop so recordings never show the user's other windows. Close with Esc or kill."""
import tkinter as tk, sys
color = ("#" + sys.argv[1].lstrip("#")) if len(sys.argv) > 1 else "#2b3a4f"
r = tk.Tk(); r.overrideredirect(True); r.attributes("-topmost", True); r.geometry("2560x1440+0+0"); r.configure(bg=color)
r.bind("<Escape>", lambda e: r.destroy()); r.mainloop()
