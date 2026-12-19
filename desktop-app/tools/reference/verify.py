"""Offline differential tests for the November 2018 keyboard. No host DLL loading."""

import hashlib, itertools, random, re, string, struct, subprocess, sys, zipfile
from pathlib import Path
import pefile
from unicorn import Uc, UC_ARCH_X86, UC_MODE_32, UC_HOOK_CODE
from unicorn.x86_const import UC_X86_REG_ESP, UC_X86_REG_EAX, UC_X86_REG_EIP

root = Path(__file__).resolve().parents[2]
dest = root / "build/ref"
dest.mkdir(parents=True, exist_ok=True)
archive = Path(sys.argv[1]).expanduser()
with zipfile.ZipFile(archive) as z:
    for filename, digest in {
        "keyboard.dll": "8fc23dfc0b40dc5ea68cb855995865a2d92b5a9e84c4b8fda5004d5282f0d8f2",
        "host.exe": "65770097ecee9e965e6ed3a44812f148ff728475473505f180bef17b2b099565",
    }.items():
        suffix = Path(filename).suffix
        [entry] = [name for name in z.namelist() if name.lower().endswith(suffix)]
        data = z.read(entry)
        if hashlib.sha256(data).hexdigest() != digest:
            raise ValueError("Expected the original 2018 build: " + filename)
        (dest / filename).write_bytes(data)
p = pefile.PE(str(dest / "keyboard.dll"))
u = Uc(UC_ARCH_X86, UC_MODE_32)
base = p.OPTIONAL_HEADER.ImageBase
u.mem_map(base, 0x60000)
u.mem_write(base, p.get_memory_mapped_image())
u.mem_map(0, 0x1000)
u.mem_map(0x100000, 0x8000000)


def rd(a):
    return int.from_bytes(u.mem_read(a, 4), "little")


def wr(a, v):
    u.mem_write(a, struct.pack("<I", v))


sp = 0x300000
buf = 0x310000
heap = 0x400000
names = {}


def stub(u, a, size, user):
    global heap
    s = u.reg_read(UC_X86_REG_ESP)
    val = 0
    pop = 0
    if names.get(a) == b"GetLastError":
        u.reg_write(UC_X86_REG_EAX, 0)
        u.reg_write(UC_X86_REG_ESP, s + 4)
        u.reg_write(UC_X86_REG_EIP, rd(s))
        return
    if names.get(a) == b"SetLastError":
        pop = 4
    if names.get(a) in (b"EncodePointer", b"DecodePointer"):
        val = rd(s + 4)
        pop = 4
    if names.get(a) == b"HeapAlloc":
        val = heap
        heap += (rd(s + 12) + 15) & ~15
        pop = 12
    elif names.get(a) == b"HeapFree":
        val = 1
        pop = 12
    if pop:
        u.reg_write(UC_X86_REG_EAX, val)
        u.reg_write(UC_X86_REG_ESP, s + 4 + pop)
        u.reg_write(UC_X86_REG_EIP, rd(s))
        return
    if a == 0x10019D03:
        val = heap
        heap += (rd(s + 4) + 15) & ~15
    elif a == 0x1001A763:
        pass
    elif names.get(a) in (b"EnterCriticalSection", b"LeaveCriticalSection"):
        pop = 4
    elif names.get(a) == b"GetModuleFileNameW":
        t = "C:\\host.exe"
        val = len(t)
        pop = 12
        u.mem_write(rd(s + 8), (t + "\0").encode("utf-16le"))
    else:
        raise RuntimeError(
            (
                hex(a),
                names.get(a),
                [hex(rd(i)) for i in range(s, sp, 4) if base < rd(i) < base + 0x33000][
                    -20:
                ],
            )
        )
    u.reg_write(UC_X86_REG_EAX, val)
    u.reg_write(UC_X86_REG_ESP, s + 4 + pop)
    u.reg_write(UC_X86_REG_EIP, rd(s))


for l in p.DIRECTORY_ENTRY_IMPORT:
    for i in l.imports:
        x = 0x320000 + len(names) * 16
        names[x] = i.name
        wr(i.address, x)
for a, b in [(0x320000, 0x32FFFF), (0x10019D03, 0x10019D03), (0x1001A763, 0x1001A763)]:
    u.hook_add(UC_HOOK_CODE, stub, begin=a, end=b)


def run(a, *args):
    for i, v in enumerate((0x110000,) + args):
        wr(sp + 4 * i, v)
    u.reg_write(UC_X86_REG_ESP, sp)
    try:
        u.emu_start(a, 0x110000, count=10000000)
        assert u.reg_read(UC_X86_REG_EIP) == 0x110000
    except:
        print("at", hex(u.reg_read(UC_X86_REG_EIP)), hex(heap))
        raise
    return u.reg_read(UC_X86_REG_EAX)


# Model a fresh installation without settings file access. The next two CRT
# routines supply the default locale and a private thread-data block.
u.hook_add(
    UC_HOOK_CODE,
    lambda u, a, s, d: u.reg_write(UC_X86_REG_EIP, 0x10005C87),
    begin=0x10005C82,
    end=0x10005C82,
)
u.mem_write(0x10020574, bytes.fromhex("31c0c3"))
u.mem_write(0x10022CBE, bytes.fromhex("b800003300c3"))
wr(0x33004C, rd(0x10049C40))
wr(0x330048, 0x332000)
run(0x10001000)
u.mem_write(buf, "Gujarati\0".encode("utf-16le"))
run(0x10005890, buf)
if rd(rd(rd(0x10049D80) + 0x94) + 24) != 5:
    raise RuntimeError("Could not select Gujarati")


def edits(keys):
    run(0x10005870)
    out = ""
    for c in keys:
        run(0x100058E0, ord(c), 0, 0, buf)
        handled, delete, n = struct.unpack("<HHH", u.mem_read(buf, 6))
        if delete > len(out) or n > 350 or handled > 1:
            raise ValueError(keys, delete, n, handled)
        inserted = bytes(u.mem_read(buf + 6, n * 2)).decode("utf-16le")
        out = out[: len(out) - delete] + inserted + ("" if handled else c)
        yield out


def corpus():
    letters = "k kh g gh NG ch chh j jh NY T Th D Dh N t th d dh n p ph b bh m y r l v sh Sh s h L x Gn".split()
    signs = "a aa i ee u oo Ru RU Lu- LU- E e ai O o au aM aM- aH".split()
    words = Path(root / "tests/passage.keys").read_text().splitlines()
    cases = words + re.findall(
        r'\{"([^"]+)",u"', Path(root / "tests/check.cpp").read_text()
    )
    cases += [a + b for a in letters for b in signs] + [
        a + "-" + b for a in letters for b in letters
    ]
    cases += list(string.ascii_letters) + [
        "".join(x) for x in itertools.product(string.ascii_letters + "-.*:|+", repeat=2)
    ]
    cases += [
        a + b
        for a in [
            "an",
            "am",
            "ki",
            "ka",
            "aa",
            "a",
            "k",
            "ki-",
            "a-",
            "k-",
            "kM",
            "k*",
            "kR",
            "kn",
            "aM",
        ]
        for b in letters + signs + ["-", "--", "---"]
    ]
    r = random.Random(5211)
    cs = "k kh g gh NG ch chh j jh NY T Th D Dh N t th d dh n p ph b bh m y r l v sh Sh s h L x Gn Gy R S w C Ch f z".split()
    vs = "a aa i ee u oo Ru RU Lu- LU- E e ai O o au aM aM- aH A I U Ri RI ou".split()
    words = Path(root / "tests/passage.keys").read_text().split()
    cases += [w[:i] for w in words for i in range(1, len(w) + 1)]
    cases += [a + b for a in cs for b in cs]
    cases += [a + b for a in vs for b in vs]
    cases += [
        a + b + c
        for a in ["a", "ka", "ke", "ki", "kaa", "k", "i", "aM"]
        for b in ["n", "m"]
        for c in cs
    ]
    cases += [
        "".join(r.choice(cs) + r.choice(vs + [""] * 10) for j in range(r.randint(1, 4)))
        for i in range(6000)
    ]
    return list(dict.fromkeys(w for w in cases if w))


keys = corpus()
seen = {}
events = 0
for i, w in enumerate(keys):
    for j, text in enumerate(edits(w), 1):
        events += 1
        prefix = w[:j]
        if seen.setdefault(prefix, text) != text:
            raise ValueError("Inconsistent result", prefix)
    if i % 2000 == 0:
        print(i, "cases processed", flush=True)
with (dest / "results.tsv").open("w") as f:
    for k, v in seen.items():
        print(k, v, sep="\t", file=f)
print(len(keys), "sequences,", events, "key events,", len(seen), "unique prefixes")
subprocess.run(
    [
        "c++",
        "-std=c++17",
        "-O2",
        str(root / "tools/reference/compare.cpp"),
        "-o",
        str(dest / "compare"),
    ],
    check=True,
)
with (dest / "results.tsv").open() as src, (dest / "differences.tsv").open("w") as diff:
    subprocess.run([str(dest / "compare")], stdin=src, stdout=diff, check=True)
