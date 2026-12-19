"""Assemble a Debian binary package on a non-Debian build host."""
import io
import sys
import tarfile
from pathlib import Path

control = b"""Package: bhasha-ime
Version: 0.2.0
Architecture: amd64
Maintainer: Bhasha IME <hironate@users.noreply.github.com>
Depends: ibus, python3, python3-gi, gir1.2-ibus-1.0, libc6 (>= 2.31)
Description: Offline Indic phonetic input for IBus
"""

def archive(files):
    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode="w:xz", format=tarfile.GNU_FORMAT) as tar:
        for name, data, mode in files:
            info = tarfile.TarInfo("./" + name)
            info.mode = mode
            info.size = len(data)
            info.uname = info.gname = "root"
            tar.addfile(info, io.BytesIO(data))
    return buf.getvalue()

def member(name, data):
    header = f"{name:<16}{0:<12}{0:<6}{0:<6}{100644:<8}{len(data):<10}`\n"
    return header.encode() + data + b"\n" * (len(data) % 2)

base = Path(__file__).resolve().parent
files = [
    ("usr/share/icons/hicolor/48x48/apps/bhasha-ime.png",
     (base.parents[1]/"chrome-extension/icons/icon48.png").read_bytes(), 0o644),
    ("usr/lib/bhasha/libbhasha.so", (base.parent/"build/libbhasha.so").read_bytes(), 0o644),
    ("usr/lib/bhasha/engine.py", (base/"engine.py").read_bytes(), 0o755),
    ("usr/share/ibus/component/bhasha.xml", (base/"bhasha.xml").read_bytes().replace(b"/usr/local/lib/",b"/usr/lib/"), 0o644),
]
(Path(sys.argv[1])/"Bhasha-Linux-amd64.deb").write_bytes(
    b"!<arch>\n" + member("debian-binary", b"2.0\n") +
    member("control.tar.xz", archive([("control", control, 0o644)])) +
    member("data.tar.xz", archive(files)))
