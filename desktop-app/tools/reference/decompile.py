"""Produce local pseudocode for the reference build after verify.py."""

from pathlib import Path
import angr

folder = Path(__file__).resolve().parents[2] / "build" / "ref"
for name, entries in {
    "host.exe": [0x407D70],
    "keyboard.dll": [
        0x100058E0,
        0x1000FD00,
        0x1000F8B0,
        0x10001670,
        0x10002880,
        0x100013B0,
    ],
}.items():
    project = angr.Project(str(folder / name), auto_load_libs=False)
    cfg = project.analyses.CFGFast(normalize=True, data_references=True)
    for address in entries:
        function = cfg.kb.functions[address]
        result = project.analyses.Decompiler(function, cfg=cfg.model)
        (folder / f"{address:x}.c").write_text(result.codegen.text)
