#!/bin/bash
set -eu
cd "$(dirname "$0")/../desktop-app"
logo="$PWD/../website/public/logo.png"
icon_dir="$PWD/build/icons"
iconset="$icon_dir/Bhasha.iconset"
mkdir -p "$iconset"
for size in 16 32 128 256 512; do
    doubled=$((size * 2))
    sips -z "$size" "$size" "$logo" --out "$iconset/icon_${size}x${size}.png" >/dev/null
    sips -z "$doubled" "$doubled" "$logo" --out "$iconset/icon_${size}x${size}@2x.png" >/dev/null
done
iconutil -c icns "$iconset" -o "$icon_dir/Bhasha.icns"
for size in 16 20 24 32 40 48 64 128 256; do
    sips -z "$size" "$size" "$logo" --out "$icon_dir/${size}.png" >/dev/null
done
sips -z 36 36 "$logo" --out "$icon_dir/Status@2x.png" >/dev/null
sips -z 18 18 "$logo" --out "$icon_dir/Status.png" >/dev/null
python3 - "$icon_dir" <<'PY'
from pathlib import Path
from struct import pack
from sys import argv

folder = Path(argv[1])
sizes = (16, 20, 24, 32, 40, 48, 64, 128, 256)
images = [(folder / f"{size}.png").read_bytes() for size in sizes]
header = bytearray(pack("<HHH", 0, 1, len(sizes)))
offset = 6 + 16 * len(sizes)
for size, png in zip(sizes, images):
    dimension = size % 256
    header.extend(pack("<BBBBHHII", dimension, dimension, 0, 0, 1, 32, len(png), offset))
    offset += len(png)
(folder / "Bhasha.ico").write_bytes(header + b"".join(images))
PY
