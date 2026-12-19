#!/usr/bin/python3
import ctypes as c
from pathlib import Path
import os
import xml.etree.ElementTree as ET
import gi

gi.require_version("IBus", "1.0")
from gi.repository import IBus, GLib

core = c.CDLL(str(Path(__file__).with_name("libbhasha.so")))
core.render.argtypes = [c.c_char_p, c.c_uint]
core.render.restype = c.c_char_p
core.accepts.argtypes = [c.c_uint]
core.accepts.restype = c.c_bool
M = IBus.ModifierType


class Engine(IBus.Engine):
    layout = 0
    english = False
    keys = ""

    def render(self):
        return core.render(self.keys.encode("ascii"), self.layout).decode()

    def do_reset(self):
        self.keys = ""
        self.hide_preedit_text()

    def commit(self, raw=False):
        if self.keys:
            text = self.keys if raw else self.render()
            self.do_reset()
            self.commit_text(IBus.Text.new_from_string(text))

    def do_focus_out(self):
        self.do_reset()

    def do_disable(self):
        self.commit()

    def do_process_key_event(self, key, code, state):
        if state & M.RELEASE_MASK or key in (IBus.KEY_Shift_L, IBus.KEY_Shift_R):
            return False
        if state & (M.CONTROL_MASK | M.MOD1_MASK | M.SUPER_MASK | M.MOD4_MASK):
            self.commit()
            return False
        if key == toggle and not state & M.SHIFT_MASK:
            self.commit()
            self.english = not self.english
            return True
        if self.english:
            return False
        if key == IBus.KEY_BackSpace and self.keys:
            self.keys = self.keys[:-1]
        elif key == IBus.KEY_Escape and self.keys:
            self.commit(raw=True)
            return True
        elif core.accepts(key):
            if len(self.keys) >= 256:
                self.commit()
            self.keys += chr(key)
        else:
            self.commit()
            return False
        text = self.render()
        self.update_preedit_text_with_mode(IBus.Text.new_from_string(text), len(text),
                                          bool(text), IBus.PreeditFocusMode.COMMIT)
        return True


config = Path(os.environ.get("XDG_CONFIG_HOME", Path.home()/".config"))/"bhasha"/"shortcut"
shortcut = config.read_text().strip() if config.is_file() else "F9"
toggle = getattr(IBus, "KEY_" + shortcut) if shortcut in {f"F{i}" for i in range(6,13)} else None


if __name__ == "__main__":
    IBus.init()
    loop = GLib.MainLoop()
    bus = IBus.Bus()
    bus.connect("disconnected", lambda *_: loop.quit())
    factory = IBus.Factory.new(bus.get_connection())
    registry = Path(__file__).with_name("bhasha.xml")
    if not registry.exists():
        registry = Path("/usr/share/ibus/component/bhasha.xml")
    for index, entry in enumerate(ET.parse(registry).findall("./engines/engine")):
        name = f"BhashaLayout{index}"
        layout = type(name, (Engine,), {"layout": index, "__gtype_name__": name})
        factory.add_engine(entry.findtext("name"), layout.__gtype__)
    bus.request_name("org.freedesktop.IBus.Bhasha", 0)
    loop.run()
