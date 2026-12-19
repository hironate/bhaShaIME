#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
out="$PWD/website/public/downloads"
mkdir -p "$out" desktop-app/build
zig="${ZIG:-$(command -v zig || echo "$PWD/desktop-app/build/toolchain/ziglang/zig")}"
cd desktop-app
bash ../scripts/build-icons.sh
printf '101 ICON "Bhasha.ico"\n' > build/icons/Bhasha.rc
(cd build/icons && "$zig" rc /fo Bhasha.res Bhasha.rc)
"$zig" c++ -target x86_64-windows-gnu -O2 -s -std=c++17 windows/main.cpp build/icons/Bhasha.res -luser32 -lgdi32 -ladvapi32 -lshell32 -Wl,--subsystem,windows -o build/Bhasha.exe
cp build/Bhasha.exe "$out/Bhasha-Windows-x64.exe"
"$zig" c++ -target x86_64-linux-gnu.2.31 -O2 -s -std=c++17 -shared -fPIC linux/bridge.cpp -o build/libbhasha.so
python3 linux/package.py "$out"
bash mac/build.sh
hdiutil create -ov -fs HFS+ -volname "Bhasha IME" -srcfolder build/mac.noindex/installer -format UDZO "$out/Bhasha-macOS.dmg"
hdiutil verify "$out/Bhasha-macOS.dmg"
cd "$out"
shasum -a 256 Bhasha-* > SHA256SUMS
